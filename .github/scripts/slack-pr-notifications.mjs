import { setTimeout as wait } from "node:timers/promises";

import {
  buildPrMessage,
  buildPrReply,
  buildReviewRequestReply,
} from "./slack-pr-message.mjs";

const COMMENT_PREFIX = "<!-- slack-pr-thread: ";
const COMMENT_SUFFIX = " -->";
const COMMENT_NOTICE =
  "🤖 Slack 알림 연동용 댓글입니다. 스레드 연결을 위해 유지해 주세요.";
const CHANNEL_ID = /^[CG][A-Z0-9]+$/;
const USER_ID = /^[UW][A-Z0-9]+$/;
const MESSAGE_TS = /^\d+\.\d{6}$/;
const WORKFLOW_PATH = ".github/workflows/slack-pr.yml";

const readConfig = (rawConfig) => {
  const { channel, members } = JSON.parse(rawConfig);
  const entries = Object.entries(members ?? {});
  if (
    !CHANNEL_ID.test(channel) ||
    entries.length !== 4 ||
    new Set(entries.map(([, member]) => member?.id)).size !== entries.length ||
    entries.some(
      ([, member]) =>
        !USER_ID.test(member?.id) ||
        typeof member.name !== "string" ||
        !member.name.trim(),
    )
  ) {
    throw new Error(
      "SLACK_PR_CONFIG requires a channel and four Slack members.",
    );
  }

  return { channel, members: new Map(entries) };
};

const getNotification = (context) => {
  const { action, pull_request: pullRequest, review, sender } = context.payload;
  if (!pullRequest || pullRequest.draft) return null;

  if (context.eventName === "pull_request_review" && action === "submitted") {
    const { state, user: reviewer } = review;
    if (!["approved", "changes_requested", "commented"].includes(state)) {
      return null;
    }
    if (
      state === "commented" &&
      (reviewer.type === "Bot" ||
        reviewer.login.endsWith("[bot]") ||
        reviewer.login.toLowerCase() === pullRequest.user.login.toLowerCase())
    ) {
      return null;
    }

    return {
      type: state,
      key: `review-${review.id}`,
      actor: reviewer.login,
      url: review.html_url,
    };
  }

  if (context.eventName !== "pull_request") return null;
  if (action === "opened" || action === "ready_for_review") {
    return { type: "opened" };
  }

  if (action === "closed" && pullRequest.merged) {
    return {
      type: "merged",
      key: "merge-reply",
      actor: pullRequest.merged_by?.login ?? sender.login,
    };
  }

  return null;
};

const createSlackClient = (token, fetch) => {
  const request = async (method, params, httpMethod = "POST") => {
    const url = new URL(`https://slack.com/api/${method}`);
    const options = {
      method: httpMethod,
      headers: { Authorization: `Bearer ${token}` },
    };
    if (httpMethod === "GET") {
      url.search = new URLSearchParams(params).toString();
    } else {
      options.headers["Content-Type"] = "application/json; charset=utf-8";
      options.body = JSON.stringify(params);
    }

    for (let attempt = 0; ; attempt += 1) {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(15_000),
      });

      if (response.status === 429 && attempt < 2) {
        const retryAfter = Math.max(
          Number(response.headers.get("Retry-After")) || 1,
          1,
        );
        if (retryAfter <= 60) {
          await wait(retryAfter * 1000);
          continue;
        }
      }

      if (!response.ok) {
        throw new Error(`Slack ${method} failed (HTTP ${response.status}).`);
      }

      const data = await response.json();
      if (!data.ok) throw new Error(`Slack ${method} failed (${data.error}).`);
      return data;
    }
  };

  let identity;
  const findMessage = async (method, params, blockIds) => {
    identity ??= await request("auth.test", {});
    let cursor = "";

    do {
      const query = { ...params, limit: 100 };
      if (cursor) query.cursor = cursor;
      const page = await request(method, query, "GET");
      const message = page.messages.find(
        ({ bot_id, user, blocks }) =>
          ((identity.bot_id && bot_id === identity.bot_id) ||
            (identity.user_id && user === identity.user_id)) &&
          blocks?.some(({ block_id }) => blockIds.includes(block_id)),
      );
      if (message) return message;

      cursor = page.response_metadata?.next_cursor;
    } while (cursor);

    return null;
  };

  const postMessage = (message) =>
    request("chat.postMessage", {
      ...message,
      unfurl_links: false,
      unfurl_media: false,
    });

  const findInThread = ({ channel, ts }, blockId) =>
    findMessage("conversations.replies", { channel, ts }, [blockId]);

  return { request, findMessage, postMessage, findInThread };
};

const findThread = async (github, pullRequestParams) => {
  for await (const { data: comments } of github.paginate.iterator(
    github.rest.issues.listComments,
    { ...pullRequestParams, per_page: 100 },
  )) {
    for (const comment of comments) {
      if (comment.user?.login !== "github-actions[bot]") continue;

      const marker = comment.body
        ?.split(/\r?\n/)
        .find(
          (line) =>
            line.startsWith(COMMENT_PREFIX) && line.endsWith(COMMENT_SUFFIX),
        );
      if (!marker) continue;

      const thread = JSON.parse(
        marker.slice(COMMENT_PREFIX.length, -COMMENT_SUFFIX.length),
      );
      if (!CHANNEL_ID.test(thread.channel) || !MESSAGE_TS.test(thread.ts)) {
        throw new Error(
          "The Slack thread marker contains an invalid channel or timestamp.",
        );
      }
      return thread;
    }
  }

  return null;
};

const saveThread = async (github, pullRequestParams, channel, ts) => {
  if (!MESSAGE_TS.test(ts)) {
    throw new Error("Slack did not return a message timestamp.");
  }

  const thread = { channel, ts };
  await github.rest.issues.createComment({
    ...pullRequestParams,
    body: `${COMMENT_NOTICE}\n\n${COMMENT_PREFIX}${JSON.stringify(thread)}${COMMENT_SUFFIX}`,
  });
  return thread;
};

const firstBecameReadyAfterActivation = async (github, repo, pullRequest) => {
  // The first workflow commit on the default branch marks the rollout.
  const commits = await github.paginate(github.rest.repos.listCommits, {
    ...repo,
    path: WORKFLOW_PATH,
    per_page: 100,
  });
  const activatedAt = Date.parse(commits.at(-1)?.commit?.committer?.date);
  if (!Number.isFinite(activatedAt)) return false;
  if (Date.parse(pullRequest.created_at) >= activatedAt) return true;

  // For older PRs, the first draft transition distinguishes starting as a draft
  // from returning to Ready after initially opening for review.
  for await (const { data: events } of github.paginate.iterator(
    github.rest.issues.listEventsForTimeline,
    { ...repo, issue_number: pullRequest.number, per_page: 100 },
  )) {
    const firstTransition = events.find(
      ({ event }) =>
        event === "ready_for_review" || event === "convert_to_draft",
    );
    if (firstTransition) {
      return (
        firstTransition.event === "ready_for_review" &&
        Date.parse(firstTransition.created_at) >= activatedAt
      );
    }
  }

  return false;
};

export const notifyPullRequest = async ({
  github,
  context,
  env = process.env,
  fetch = globalThis.fetch,
}) => {
  const event = getNotification(context);
  if (!event) return;

  const { SLACK_BOT_TOKEN: token, SLACK_PR_CONFIG: rawConfig } = env;
  if (!token || !rawConfig) {
    throw new Error(
      "Slack notifications require SLACK_BOT_TOKEN and SLACK_PR_CONFIG.",
    );
  }

  const { channel, members } = readConfig(rawConfig);
  const pullRequest = context.payload.pull_request;
  if (!members.has(pullRequest.user.login)) return;

  const slack = createSlackClient(token, fetch);
  const pullRequestParams = {
    ...context.repo,
    issue_number: pullRequest.number,
  };
  const messageKey = `github-pr-${context.payload.repository.id}-${pullRequest.number}`;
  const parentBlocks = {
    summary: `${messageKey}-open`,
    review: `${messageKey}-review-request`,
    merged: `${messageKey}-merged`,
  };
  const isOpening = event.type === "opened";
  let thread = await findThread(github, pullRequestParams);

  if (!thread) {
    // Slack may have accepted the post before GitHub saved the marker.
    const existing = await slack.findMessage(
      "conversations.history",
      { channel, oldest: String(Date.parse(pullRequest.created_at) / 1000) },
      Object.values(parentBlocks),
    );
    if (existing) {
      thread = await saveThread(
        github,
        pullRequestParams,
        channel,
        existing.ts,
      );
    }
  }

  let initialStatus;
  if (
    isOpening &&
    thread &&
    (await slack.findInThread(thread, parentBlocks.review))
  ) {
    return;
  }

  if (!thread || isOpening) {
    const { data: latest } = await github.rest.pulls.get({
      ...context.repo,
      pull_number: pullRequest.number,
    });
    const isReady = !latest.draft && latest.state === "open";
    const shouldRequestReview =
      isReady &&
      (await firstBecameReadyAfterActivation(github, context.repo, latest));

    if (isOpening && !shouldRequestReview) return;

    if (thread) {
      const reply = buildReviewRequestReply({
        pullRequest: latest,
        members,
        blockId: parentBlocks.review,
      });
      await slack.postMessage({
        channel: thread.channel,
        thread_ts: thread.ts,
        ...reply,
      });
      return;
    }

    initialStatus = latest.merged ? "merged" : "summary";
    if (shouldRequestReview) initialStatus = "review";

    const message = buildPrMessage({
      pullRequest: latest,
      members,
      blockId: parentBlocks[initialStatus],
      status: initialStatus,
    });
    const posted = await slack.postMessage({ channel, ...message });
    thread = await saveThread(github, pullRequestParams, channel, posted.ts);
  }

  if (isOpening) return;

  const replyBlock = `${messageKey}-${event.key}`;
  // The event-specific block also lets reruns detect replies already sent.
  const existingReply = await slack.findInThread(thread, replyBlock);
  if (existingReply) return;

  if (event.type === "merged" && initialStatus !== "merged") {
    const mergedMessage = buildPrMessage({
      pullRequest,
      members,
      blockId: parentBlocks.merged,
      status: "merged",
    });
    await slack.request("chat.update", { ...thread, ...mergedMessage });
  }

  const reply = buildPrReply({
    event,
    pullRequest,
    members,
    blockId: replyBlock,
  });
  await slack.postMessage({
    channel: thread.channel,
    thread_ts: thread.ts,
    ...reply,
  });
};

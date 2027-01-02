const escapeSlackText = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const getSummary = (body) => {
  const lines = (body ?? "").replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  const heading = lines.findIndex((line) =>
    /^#{1,6}\s+(?:📌\s*)?Summary\s*$/i.test(line.trim()),
  );
  if (heading === -1) return "";

  for (const line of lines.slice(heading + 1)) {
    if (/^\s*#{1,6}\s/.test(line)) break;

    const summary = line
      .trim()
      .replace(/^(?:>\s*)+/, "")
      .replace(/^(?:[-+*]|\d+[.)])\s+/, "")
      .trim();
    if (
      !summary ||
      /^[-+*]$/.test(summary) ||
      summary.startsWith("관련 있는 Issue를 태그해주세요.") ||
      /^(?:(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+)?#\d+(?:\s*,?\s*#\d+)*\.?$/i.test(
        summary,
      )
    ) {
      continue;
    }

    const characters = Array.from(summary);
    return characters.length > 240
      ? `${characters.slice(0, 239).join("")}…`
      : summary;
  }

  return "";
};

const plainText = (text) => ({ type: "plain_text", text });

const markdownText = (text) => ({ type: "mrkdwn", verbatim: true, text });

const getName = (members, login) => members.get(login)?.name ?? `${login} 님`;

const linkButton = (label, url) => ({
  type: "actions",
  elements: [{ type: "button", text: plainText(label), url }],
});

const PR_HEADINGS = {
  review: "공주님들 앞으로 리뷰 요청이 도착했어요 💌",
  summary: "PR 진행 소식이 도착했어요 💌",
  merged: "🎉 머지 완료",
};

const getReviewers = (members, author) =>
  [...members]
    .filter(([login]) => login !== author)
    .map(([, member]) => member);

const mentionReviewers = (reviewers) =>
  markdownText(reviewers.map(({ id }) => `<@${id}>`).join(" "));

export const buildPrMessage = ({ pullRequest, members, blockId, status }) => {
  const author = pullRequest.user.login;
  const heading = PR_HEADINGS[status];
  const title = `#${pullRequest.number} ${pullRequest.title}`;
  const summary = getSummary(pullRequest.body);
  const details = [title];
  if (summary) details.push(`Summary · ${summary}`);
  details.push(`Author · ${getName(members, author)}`);

  const text = [heading, ...details];
  const blocks = [
    { type: "header", block_id: blockId, text: plainText(heading) },
    { type: "section", text: plainText(details.join("\n")) },
  ];

  if (status !== "summary") {
    const reviewers = getReviewers(members, author);
    const names = reviewers.map(({ name }) => name).join(", ");
    const reviewerLine =
      status === "review" ? mentionReviewers(reviewers) : plainText(names);
    text.push(names);
    blocks.push({ type: "section", text: reviewerLine });
  }

  blocks.push(linkButton("PR 보기", pullRequest.html_url));

  return {
    text: text.map(escapeSlackText).join("\n"),
    blocks,
  };
};

export const buildReviewRequestReply = ({ pullRequest, members, blockId }) => {
  const reviewers = getReviewers(members, pullRequest.user.login);
  const names = reviewers.map(({ name }) => name).join(", ");

  return {
    text: escapeSlackText(`${PR_HEADINGS.review}\n${names}`),
    blocks: [
      {
        type: "header",
        block_id: blockId,
        text: plainText(PR_HEADINGS.review),
      },
      { type: "section", text: mentionReviewers(reviewers) },
      linkButton("PR 보기", pullRequest.html_url),
    ],
  };
};

export const buildPrReply = ({ event, pullRequest, members, blockId }) => {
  const name = getName(members, event.actor).trimEnd();
  const actor = name.endsWith("님") ? name : `${name}님`;
  let text;

  switch (event.type) {
    case "merged":
      text = `🎉 ${actor}이 ${pullRequest.base.ref}에 머지했어요.`;
      break;
    case "approved":
      text = `✅ ${actor}이 PR을 승인했어요.`;
      break;
    case "changes_requested":
      text = `✏️ ${actor}이 수정을 요청했어요.`;
      break;
    case "commented":
      text = `💬 ${actor}이 리뷰를 남겼어요.`;
      break;
    default:
      throw new Error(`Unsupported Slack reply event: ${event.type}`);
  }

  const section = { type: "section", block_id: blockId, text: plainText(text) };
  if (event.type !== "changes_requested" && event.type !== "commented") {
    return { text: escapeSlackText(text), blocks: [section] };
  }

  const author = members.get(pullRequest.user.login);
  section.text = markdownText(
    `${escapeSlackText(text)} <@${author.id}> 확인 부탁드려요!`,
  );
  return {
    text: escapeSlackText(`${text} ${author.name} 확인 부탁드려요!`),
    blocks: [section, linkButton("리뷰 보기", event.url)],
  };
};

const escapeSlackText = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const getSummary = (body) => {
  const lines = (body ?? "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\r?\n/);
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

export const buildPrMessage = ({ pullRequest, members, blockId, merged }) => {
  const author = pullRequest.user.login;
  const reviewers = [...members].filter(([login]) => login !== author);
  const heading = merged
    ? "🎉 머지 완료"
    : "공주님들 앞으로 리뷰 요청이 도착했어요 💌";
  const title = `#${pullRequest.number} ${pullRequest.title}`;
  const summary = getSummary(pullRequest.body);
  const details = [title];
  if (summary) details.push(`Summary · ${summary}`);
  details.push(`Author · ${getName(members, author)}`);

  const reviewerNames = reviewers.map(([, member]) => member.name).join(", ");
  const reviewerLine = merged
    ? plainText(reviewerNames)
    : markdownText(reviewers.map(([, member]) => `<@${member.id}>`).join(" "));

  return {
    text: [heading, ...details, reviewerNames].map(escapeSlackText).join("\n"),
    blocks: [
      { type: "header", block_id: blockId, text: plainText(heading) },
      { type: "section", text: plainText(details.join("\n")) },
      { type: "section", text: reviewerLine },
      linkButton("PR 보기", pullRequest.html_url),
    ],
  };
};

export const buildPrReply = ({ event, pullRequest, members, blockId }) => {
  const actor = getName(members, event.actor);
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
    default:
      throw new Error(`Unsupported Slack reply event: ${event.type}`);
  }

  const section = { type: "section", block_id: blockId, text: plainText(text) };
  if (event.type !== "changes_requested") {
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

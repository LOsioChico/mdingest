/** Leave the body unchanged if it has no H1 outside fenced code. */
export function insertCoverAfterH1(
  body: string,
  cover: string | null | undefined,
  alt: string,
): string {
  if (!cover) return body;

  let fence: string | undefined;
  let listIndent = "";
  for (const match of body.matchAll(/^.+/gm)) {
    const line = match[0];
    if (fence) {
      // A closing fence can be longer, with only spaces or tabs after it.
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
      if (close?.[1]?.startsWith(fence)) fence = undefined;
      continue;
    }

    // A fence on a list marker belongs to that item, including its indented closer.
    if (listIndent && (line.startsWith(listIndent) || !line.trim())) continue;
    const item = /^ {0,3}(?:[-+*]|\d{1,9}[.)]) +(?=`{3,}|~{3,})/.exec(line);
    listIndent = item ? " ".repeat(item[0].length) : "";

    if (/^# ./.test(line)) {
      const end = match.index + line.length;
      return `${body.slice(0, end)}\n\n![${alt}](${cover})${body.slice(end)}`;
    }

    // Backtick fences cannot contain backticks in their info string.
    const open = /^ {0,3}(`{3,}|~{3,})(.*)/.exec(line);
    if (open?.[1]?.startsWith("`") && open[2]?.includes("`")) continue;
    fence = open?.[1];
  }
  return body;
}

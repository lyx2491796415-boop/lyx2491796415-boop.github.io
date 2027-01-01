/**
 * Calculates the estimated reading time for a given piece of text.
 * Strips markdown/MDX syntax before counting words for a more accurate result.
 *
 * @param body - Raw markdown/MDX string content
 * @param wordsPerMinute - Average reading speed (default: 200 wpm)
 * @returns Formatted string like "3 min read" or "< 1 min read"
 */
export function getReadingTime(
  body: string,
  _locale = "zh-CN",
  wordsPerMinute = 200
): string {
  // Strip frontmatter
  const withoutFrontmatter = body.replace(/^---[\s\S]*?---\n?/, "");

  // Strip common markdown/MDX syntax that isn't real words
  const plainText = withoutFrontmatter
    .replace(/```[\s\S]*?```/g, "") // fenced code blocks
    .replace(/`[^`]*`/g, "") // inline code
    .replace(/!\[.*?\]\(.*?\)/g, "") // images
    .replace(/\[(.*?)\]\(.*?\)/g, "$1") // links → keep link text
    .replace(/^#{1,6}\s+/gm, "") // headings
    .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, "$1") // bold/italic
    .replace(/^\s*[-*+>|]\s*/gm, "") // lists, blockquotes, tables
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();

  const cjkCount = (plainText.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinCount = plainText
    .replace(/[\u4e00-\u9fff]/g, " ")
    .split(" ")
    .filter(Boolean).length;
  const minutes = Math.ceil(cjkCount / 400 + latinCount / wordsPerMinute);

  return minutes < 1 ? "不到 1 分钟" : `约 ${minutes} 分钟`;
}

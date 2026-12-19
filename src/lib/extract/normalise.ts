/** Clean extracted text: line endings, bullets, hyphenation, whitespace. */
export function normaliseText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/[•‣▪●◦]/g, "-")
    .replace(/(\w)-\n(\w)/g, "$1$2") // join words broken across lines
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

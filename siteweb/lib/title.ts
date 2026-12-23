export function splitHeroTitle(title: string) {
  const cleaned = title.replace(/\s+/g, " ").trim();
  const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length >= 2) {
    const accent = sentences[sentences.length - 1].replace(/^(une|un|la|le|l['’])\s+/i, "");
    return { lead: sentences.slice(0, -1).join(" "), accent };
  }
  const words = cleaned.split(" ");
  if (words.length >= 2) {
    return { lead: words.slice(0, -1).join(" "), accent: words[words.length - 1] };
  }
  return { lead: cleaned, accent: "" };
}

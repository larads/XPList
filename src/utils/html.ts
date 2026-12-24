const HTML_ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&bull;': '•',
  '&mdash;': '—',
  '&ndash;': '–',
  '&trade;': '™',
  '&reg;': '®',
  '&copy;': '©',
};

/**
 * Converts Steam's rich HTML/BBCode descriptions into clean, readable plain text
 * suitable for React Native <Text> components while preserving paragraphs and bullets.
 */
export function sanitizeSteamHtml(raw: string | undefined | null): string {
  if (!raw) return '';

  let text = raw
    // Strip embedded video/image/script blocks completely
    .replace(/<video[\s\S]*?<\/video>/gi, '')
    .replace(/<img[^>]*>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // Preserve structural spacing
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<h[1-6][^>]*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    // Remove all remaining HTML tags
    .replace(/<[^>]+>/g, '');

  // Decode named entities
  text = text.replace(/&[a-zA-Z0-9#]+;/g, (entity) => {
    if (HTML_ENTITY_MAP[entity]) {
      return HTML_ENTITY_MAP[entity];
    }
    const decMatch = /^&#(\d+);$/.exec(entity);
    if (decMatch) {
      return String.fromCharCode(Number(decMatch[1]));
    }
    const hexMatch = /^&#x([0-9a-fA-F]+);$/.exec(entity);
    if (hexMatch) {
      return String.fromCharCode(parseInt(hexMatch[1], 16));
    }
    return entity;
  });

  // Normalize whitespace & excessive newlines
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

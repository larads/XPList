import { describe, expect, it } from 'vitest';
import {
  formatCompactNumber,
  formatHours,
  formatRating,
  normalizeUsername,
} from './formatters';
import { sanitizeSteamHtml } from './html';

describe('utils', () => {
  it('sanitizes Steam HTML and decodes named/numeric entities cleanly', () => {
    const html =
      '<h1>Sobre</h1><p>O melhor RPG &amp; ação &#8212; 100% épico!</p><br/><ul><li>Exploração</li><li>Chefes</li></ul>';
    const result = sanitizeSteamHtml(html);

    expect(result).toContain('Sobre');
    expect(result).toContain('O melhor RPG & ação — 100% épico!');
    expect(result).toContain('• Exploração');
    expect(result).toContain('• Chefes');
    expect(result).not.toContain('<h1>');
  });

  it('formats compact numbers, hours, ratings, and usernames', () => {
    expect(formatCompactNumber(844501)).toBe('844.5K');
    expect(formatCompactNumber(1_200_000)).toBe('1.2M');
    expect(formatCompactNumber(null)).toBe('—');
    expect(formatRating(4.5)).toBe('4.5');
    expect(formatHours(12.4)).toBe('12h');
    expect(formatHours(4.5)).toBe('4.5h');
    expect(normalizeUsername('  @@Mariana Gamer! ')).toBe('marianagamer');
  });
});

function getCharacters(word: string) {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

  return Array.from(segmenter.segment(word), ({ segment }) => segment);
}

// Returns up to 2 letters to identify a player without avatar, e.g. "Tapz_Silver" -> "TS", "-_Elo_-" -> "EL".
export function getPlayerInitials(playerName: string) {
  // Splits on anything that isn't a letter, an accent mark or a digit (spaces, _, -, symbols, emoji).
  const words = playerName.split(/[^\p{L}\p{M}\p{N}]+/u).filter((word) => word !== '');
  if (words.length === 0) {
    return '';
  }

  const initials =
    words.length === 1
      ? getCharacters(words[0]).slice(0, 2).join('')
      : `${getCharacters(words[0])[0]}${getCharacters(words[1])[0]}`;

  return initials.toLocaleUpperCase();
}

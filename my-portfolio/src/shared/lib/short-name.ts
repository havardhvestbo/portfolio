/** "Håvard Hetland Vestbø" → ["Håvard", "Vestbø"] */
export function shortName(name: string) {
  const words = name.trim().split(/\s+/);
  return words.length > 2 ? [words[0], words[words.length - 1]] : words;
}

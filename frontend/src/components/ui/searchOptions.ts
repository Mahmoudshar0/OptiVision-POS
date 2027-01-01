import type { SearchableSelectOption } from './SearchableSelect';

const normalizeSearch = (text: string) =>
  text.toLowerCase().trim().replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ');

const compactSearch = (text: string) => normalizeSearch(text).replace(/\s/g, '');

function filterByPosition(options: SearchableSelectOption[], query: string): SearchableSelectOption[] {
  const phrase = compactSearch(query);
  if (!phrase) return options;

  let bestPosition = Infinity;
  const matches: { option: SearchableSelectOption; position: number; exact: boolean }[] = [];

  for (const option of options) {
    const name = compactSearch(option.label);
    const position = name.indexOf(phrase);
    if (position < 0) continue;

    bestPosition = Math.min(bestPosition, position);
    matches.push({ option, position, exact: name === phrase });
  }

  // Search the beginning of each name first; use a later character only
  // when no item matches at an earlier position.
  return matches
    .filter(match => match.position === bestPosition)
    .sort((a, b) => Number(b.exact) - Number(a.exact))
    .map(match => match.option);
}

export function filterSearchOptions(
  options: SearchableSelectOption[],
  query: string,
  mode: 'contains' | 'position' = 'contains',
): SearchableSelectOption[] {
  if (mode === 'position') return filterByPosition(options, query);

  const normalizedQuery = normalizeSearch(query);
  const words = normalizedQuery.split(' ').filter(Boolean);
  if (!words.length) return options;

  return options
    .map(option => {
      const fields = [option.label, option.sublabel ?? '']
        .map(normalizeSearch)
        .filter(Boolean);
      const searchable = fields.join(' ');
      if (!words.every(word => searchable.includes(word))) return null;

      const rank = fields.some(field => field === normalizedQuery) ? 0
        : fields.some(field => field.startsWith(normalizedQuery)) ? 1
        : searchable.startsWith(normalizedQuery) ? 2
        : words.every(word => fields.some(field => field.startsWith(word))) ? 3
        : 4;
      return { option, rank };
    })
    .filter((match): match is { option: SearchableSelectOption; rank: number } => match !== null)
    .sort((a, b) => a.rank - b.rank)
    .map(match => match.option);
}

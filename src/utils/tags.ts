// Tags ordered by how many entries use them, most first, then alphabetically.
// A filter bar that wraps then puts the rarest tags on its second row.
export function tagsByCount(tagLists: string[][]): string[] {
  const counts = new Map<string, number>();
  for (const tags of tagLists) {
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b));
}

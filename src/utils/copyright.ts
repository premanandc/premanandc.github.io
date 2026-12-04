export const OWNER = 'Prem Chandrasekaran';

export const LICENSE = {
  name: 'CC BY 4.0',
  url: 'https://creativecommons.org/licenses/by/4.0/',
};

/** "A", "A and B", "A, B, and C" with the site owner first. */
export function copyrightHolders(coAuthors: string[] = []): string {
  const names = [OWNER, ...coAuthors];
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

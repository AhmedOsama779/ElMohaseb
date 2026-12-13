// Only real web links are accepted, so a bad value in the data can never become a "javascript:" link
export function safeHttpUrl(url: string | null | undefined): string | null {
  const value = url?.trim();
  return value && /^https?:\/\//i.test(value) ? value : null;
}

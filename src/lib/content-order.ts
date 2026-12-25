import type { Activity, Publication } from "./types";

// Partial dates retain their precision: a year/month is not an invented day.
function dateKey(value?: string): number {
  const match = /^(\d{4})(?:[./-](\d{1,2})(?:[./-](\d{1,2}))?)?$/.exec(value?.trim() ?? "");
  if (!match) return 0;
  const year = Number(match[1]);
  const month = Number(match[2] ?? 0);
  const day = Number(match[3] ?? 0);
  if (!year || (match[2] && (month < 1 || month > 12))) return 0;
  if (match[3] && (day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate())) return 0;
  return year * 10000 + month * 100 + day;
}

function publicationDateKey(publication: Publication): number {
  const explicit = dateKey(publication.publishedAt);
  if (explicit) return explicit;
  const meta = publication.meta ?? "";
  if (publication.category === "patent") {
    return dateKey(meta.match(/\b\d{2}-(\d{4})-\d+\b/)?.[1]);
  }
  const metaDate = meta.match(/(?:^|\s|·)(\d{4}[./-]\d{1,2}(?:[./-]\d{1,2})?)(?=\s|·|$)/)?.[1];
  return dateKey(metaDate) || dateKey(publication.title.match(/\((\d{4})\)/)?.[1]) || dateKey(meta);
}

function latestFirst<T>(items: readonly T[], key: (item: T) => number, preferLaterRows: boolean): T[] {
  return items.map((item, index) => ({ item, index, date: key(item) }))
    .sort((a, b) => b.date - a.date || (preferLaterRows ? b.index - a.index : a.index - b.index))
    .map(({ item }) => item);
}

export function sortActivities(items: readonly Activity[], preferLaterRows = false): Activity[] {
  return latestFirst(items, (item) => dateKey(item.period.split(/\s*[~～–—]\s*/)[0]), preferLaterRows);
}

export function sortPublications(items: readonly Publication[], preferLaterRows = false): Publication[] {
  return latestFirst(items, publicationDateKey, preferLaterRows);
}

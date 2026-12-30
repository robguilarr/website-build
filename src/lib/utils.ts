import { DEFAULT_CONFIGURATION } from './constants';

export const formatDate = (date: Date) => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC', // Default to UTC to prevent timezone issues
  });

  // Ensure we're parsing the date correctly
  return formatter.format(new Date(date));
};

export const generateAbsoluteUrl = (path: string) =>
  DEFAULT_CONFIGURATION.baseUrl.concat(path);

export const isDevelopment = () => import.meta.env.MODE === 'development';

export const includeDraft = (draft: boolean) => {
  if (isDevelopment()) return true;
  return draft !== true;
};

/*
 * Sorts items with YYYY-MM start and optional end months
 * - Items without an end are ongoing and come first
 * - Then by end month descending, then start month descending
 */
export const sortByDateRange = <
  T extends { data: { start: string; end?: string } },
>(
  items: T[],
) => {
  const ongoing = '9999-99';

  return items.sort(
    (current, next) =>
      (next.data.end ?? ongoing).localeCompare(current.data.end ?? ongoing) ||
      next.data.start.localeCompare(current.data.start),
  );
};

export const formatMonth = (month?: string) =>
  month
    ? new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      }).format(new Date(`${month}-01T00:00:00Z`))
    : 'Present';

/*
 * Generic function for sorting items by year in descending order
 * - Items are sorted by year descending
 */
export const sortByYear = <T extends { data: { year: number } }>(
  items: T[],
) => {
  return items.sort((a, b) => b.data.year - a.data.year);
};

/*
 * Generic function for sorting items by date in descending order
 * - Items are sorted by date descending (newest first)
 */
export const sortByDate = <T extends { data: { date: Date } }>(
  items: T[],
) => {
  return items.sort((a, b) => {
    const dateA = new Date(a.data.date).getTime();
    const dateB = new Date(b.data.date).getTime();
    return dateB - dateA;
  });
};

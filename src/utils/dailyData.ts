import editions from '../content/editions.json';

export type Difficulty = 'easy' | 'medium' | 'hard';
export interface DailyChallenge {
  date: string;
  teams: { team1: string; team2: string };
  hotTake: string;
  puzzle: { category: string; answer: string; difficulty: Difficulty };
}
export const dailyChallenges = [...editions as DailyChallenge[]].sort((a, b) => a.date.localeCompare(b.date));
export const reviewWeek = dailyChallenges.slice(-7);
const byDate = new Map(dailyChallenges.map(edition => [edition.date, edition]));

export function dateKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
export function dateFromKey(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  // Noon local time avoids daylight-saving boundary surprises in the UI.
  return new Date(year, month - 1, day, 12);
}
export function getDailyChallengeForDate(date: Date): DailyChallenge | null {
  return byDate.get(dateKey(date)) ?? null;
}
export function initialEdition(today: Date, requested: string | null) {
  if (requested && byDate.has(requested)) return requested;
  const key = dateKey(today);
  if (byDate.has(key)) return key;
  // A fresh relaunch may not have a card for today. Show the new run rather than an empty puzzle.
  if (key < reviewWeek[0].date) return reviewWeek[0].date;
  return reviewWeek.at(-1)!.date;
}

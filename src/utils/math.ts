/**
 * Travel math helper utilities for Vagabond.AI
 */

export interface BudgetBreakdown {
  accommodation: number;
  food: number;
  activities: number;
  transportation: number;
  misc: number;
}

/**
 * Parses numeric value from a budget string (e.g., "$150/night" or "$2,500 total" -> 150 or 2500)
 */
export function parseBudgetNumber(val: string | undefined): number {
  if (!val) return 0;
  const match = val.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  if (!match) return 0;
  const num = parseFloat(match[0]);
  return isNaN(num) ? 0 : num;
}

/**
 * Calculates percentage breakdown for budget sections
 */
export function calculateBudgetPercentages(breakdown: BudgetBreakdown): Record<keyof BudgetBreakdown, number> {
  const total =
    breakdown.accommodation +
    breakdown.food +
    breakdown.activities +
    breakdown.transportation +
    breakdown.misc;

  if (total === 0) {
    return {
      accommodation: 0,
      food: 0,
      activities: 0,
      transportation: 0,
      misc: 0,
    };
  }

  return {
    accommodation: Math.round((breakdown.accommodation / total) * 100),
    food: Math.round((breakdown.food / total) * 100),
    activities: Math.round((breakdown.activities / total) * 100),
    transportation: Math.round((breakdown.transportation / total) * 100),
    misc: Math.round((breakdown.misc / total) * 100),
  };
}

/**
 * Calculates number of days between two date strings
 */
export function calculateDurationDays(startStr: string, endStr: string): number {
  const start = new Date(startStr);
  const end = new Date(endStr);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return 1;
  }

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 1;
}

/**
 * Formats a raw date string into standard beautiful locale format
 */
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  } catch {
    return dateString;
  }
}

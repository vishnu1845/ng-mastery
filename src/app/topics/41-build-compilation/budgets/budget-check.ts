import { formatSize } from '../_shared/build-files';

// SECTION THE CLI'S BUDGET RULES
// The same rules as @angular/build (src/utils/bundle-calculator.js), so the messages match ng build

/** One entry of `budgets` in angular.json. */
export interface Budget {
  type: string;
  baseline?: string;
  maximumWarning?: string;
  maximumError?: string;
  minimumWarning?: string;
  minimumError?: string;
}

/** What ng build prints when a budget is not met. */
export interface BudgetResult {
  severity: 'warning' | 'error';
  message: string;
}

/** 1 kB = 1000 bytes. A number with no unit is bytes; a % is a share of the baseline. */
export function budgetBytes(input: string, baseline?: string, factor = 1): number {
  const match = input.trim().match(/^(\d+(?:\.\d+)?)[ \t]*(%|[kmg]?b)?$/i);
  if (!match) return NaN;
  const baselineBytes = (baseline && budgetBytes(baseline)) || 0;
  let value = Number(match[1]);
  switch (match[2]?.toLowerCase()) {
    case '%':
      value = (baselineBytes * value) / 100;
      break;
    case 'kb':
      value *= 1000;
      break;
    case 'mb':
      value *= 1000 * 1000;
      break;
    case 'gb':
      value *= 1000 * 1000 * 1000;
      break;
  }
  return baselineBytes === 0 ? value : baselineBytes + value * factor;
}

/** Checks one size against one budget, like ng build does for `bundle initial`. */
export function checkBudget(
  budget: Budget,
  size: number,
  label = 'bundle initial',
): BudgetResult[] {
  const results: BudgetResult[] = [];
  const max = (limit: string | undefined, severity: BudgetResult['severity']) => {
    if (!limit) return;
    const bytes = budgetBytes(limit, budget.baseline, 1);
    if (size <= bytes) return;
    results.push({
      severity,
      message: `${label} exceeded maximum budget. Budget ${formatSize(bytes)} was not met by ${formatSize(size - bytes)} with a total of ${formatSize(size)}.`,
    });
  };
  const min = (limit: string | undefined, severity: BudgetResult['severity']) => {
    if (!limit) return;
    const bytes = budgetBytes(limit, budget.baseline, -1);
    if (size >= bytes) return;
    results.push({
      severity,
      message: `${label} failed to meet minimum budget. Budget ${formatSize(bytes)} was not met by ${formatSize(bytes - size)} with a total of ${formatSize(size)}.`,
    });
  };
  max(budget.maximumWarning, 'warning');
  max(budget.maximumError, 'error');
  min(budget.minimumWarning, 'warning');
  min(budget.minimumError, 'error');
  return results;
}

/** One line per result, the way the CLI shows it: `▲ [WARNING] …` or `✘ [ERROR] …`. */
export function describe(results: BudgetResult[]): string {
  if (!results.length) return 'no warning, no error';
  return results
    .map(({ severity, message }) =>
      severity === 'error' ? `✘ [ERROR] ${message}` : `▲ [WARNING] ${message}`,
    )
    .join(' · ');
}

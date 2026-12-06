import cronParser from "cron-parser";

/** Standard 5-field cron (minute hour dom month dow). */
const CRON_RE =
  /^(\*|(?:\d+|\d+-\d+|\*\/\d+)(?:,\d+|\d+-\d+|\*\/\d+)*)\s+(\*|(?:\d+|\d+-\d+|\*\/\d+)(?:,\d+|\d+-\d+|\*\/\d+)*)\s+(\*|(?:\d+|\d+-\d+|\*\/\d+)(?:,\d+|\d+-\d+|\*\/\d+)*)\s+(\*|(?:\d+|\d+-\d+|\*\/\d+)(?:,\d+|\d+-\d+|\*\/\d+)*)\s+(\*|(?:\d+|\d+-\d+|\*\/\d+)(?:,\d+|\d+-\d+|\*\/\d+)*)$/;

export function isValidCron(expression: string): boolean {
  if (!CRON_RE.test(expression.trim())) return false;
  try {
    cronParser.parseExpression(expression.trim());
    return true;
  } catch {
    return false;
  }
}

export function nextCronRun(expression: string, from = new Date()): Date {
  const interval = cronParser.parseExpression(expression.trim(), { currentDate: from });
  return interval.next().toDate();
}
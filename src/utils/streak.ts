export function calculateStreak(dates: string[]): number {
  const uniqueDates = [...new Set(dates)].sort((a, b) => b.localeCompare(a));
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < uniqueDates.length; i++) {
    const checkDate = new Date();
    checkDate.setDate(today.getDate() - i);
    const formatted = checkDate.toISOString().split('T')[0];
    if (uniqueDates.includes(formatted)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

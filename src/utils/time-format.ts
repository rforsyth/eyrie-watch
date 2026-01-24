/**
 * Format days until 18th birthday into a human-readable string
 * @param days Number of days until 18th birthday
 * @returns Formatted string like "2 years, 4 months" or "8 weeks"
 */
export function formatTimeTo18(days: number): string {
  if (days < 0) {
    return 'Over 18';
  }
  
  if (days === 0) {
    return 'Today';
  }
  
  // If >= 1 year, show years and months
  if (days >= 365) {
    const years = Math.floor(days / 365);
    const remainingDays = days % 365;
    const months = Math.floor(remainingDays / 30);
    
    if (months === 0) {
      return years === 1 ? '1 year' : `${years} years`;
    }
    
    const yearText = years === 1 ? '1 year' : `${years} years`;
    const monthText = months === 1 ? '1 month' : `${months} months`;
    return `${yearText}, ${monthText}`;
  }
  
  // If < 1 year, show weeks
  const weeks = Math.floor(days / 7);
  
  if (weeks === 0) {
    return days === 1 ? '1 day' : `${days} days`;
  }
  
  return weeks === 1 ? '1 week' : `${weeks} weeks`;
}

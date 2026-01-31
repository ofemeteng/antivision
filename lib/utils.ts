export function calculateStreak(checkIns: { date: Date; completed: boolean }[]): number {
    if (checkIns.length === 0) return 0;
  
    const sorted = [...checkIns].sort((a, b) => b.date.getTime() - a.date.getTime());
    let streak = 0;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
  
    for (const checkIn of sorted) {
      const checkInDate = new Date(checkIn.date);
      checkInDate.setHours(0, 0, 0, 0);
  
      const diffDays = Math.floor((now.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
  
      if (diffDays === streak && checkIn.completed) {
        streak++;
      } else {
        break;
      }
    }
  
    return streak;
  }
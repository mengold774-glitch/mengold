// Paid access is based on the server's current membership, never the nickname.
// Mistake practice and user-authored quizzes are intentionally outside this rule.
export const restrictedModule = (set) => !set.custom && !set.fixedCount && set.id !== 'fix';
export const hasPaidAccess = (member, now = Date.now()) => Boolean(
  ['plus', 'pro'].includes(member?.tier) && member.expiresAt > now,
);
export const hasFullAccess = (member, now = Date.now()) => Boolean(
  member?.creator || (Array.isArray(member?.badges) && member.badges.includes('creator')) || hasPaidAccess(member, now),
);
export function safeCount(set, requested, total, member) {
  if (set.fixedCount) return Math.min(set.fixedCount, total);
  const count = Math.min(requested, total);
  if (restrictedModule(set) && !hasFullAccess(member) && count > 30) {
    return Math.min(set.defaultCount || 20, 30, total);
  }
  return count;
}

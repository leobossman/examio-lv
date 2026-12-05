/** Friend code: the first 8 hex digits of the user id, upper-case (e.g. "3F9A12BC"). Collisions are vanishingly rare and checked on add. */
export const friendCode = (userId: string) => userId.replace(/-/g, "").slice(0, 8).toUpperCase();
export const isFriendCode = (code: string) => /^[0-9A-F]{8}$/.test(code);
/** uuid range that starts with the code, so the lookup can use the primary key. */
export function codeRange(code: string) {
  const c = code.toLowerCase();
  return { from: `${c}-0000-0000-0000-000000000000`, to: `${c}-ffff-ffff-ffff-ffffffffffff` };
}
export const TEAM_CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const isTeamCode = (code: string) => /^[A-Z0-9]{6}$/.test(code);
export const MAX_FRIENDS = 100;
export const MAX_TEAM = 30;

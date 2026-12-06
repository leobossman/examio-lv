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
/** Cryptographically random and unbiased (bytes past the last full multiple of the alphabet are redrawn), so team codes cannot be predicted. */
export function teamCode(length = 6) {
  const n = TEAM_CODE_CHARS.length;
  const limit = 256 - (256 % n);
  let out = "";
  while (out.length < length)
    for (const b of crypto.getRandomValues(new Uint8Array(length * 2)))
      if (b < limit && out.length < length) out += TEAM_CODE_CHARS[b % n];
  return out;
}
export const MAX_FRIENDS = 100;
export const MAX_TEAM = 30;

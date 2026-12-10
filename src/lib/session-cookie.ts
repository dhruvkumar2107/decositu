/** HttpOnly cookie holding the session token. */
export const SESSION_COOKIE = "decoritu_session";

/**
 * Readable marker that a session cookie probably exists, so the browser only calls
 * /api/auth/me for signed-in visitors. It carries no identity and grants nothing.
 * next.config.ts also sets it for sessions created before this cookie existed.
 */
export const SESSION_HINT_COOKIE = "decoritu_signed_in";

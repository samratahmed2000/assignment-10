/** Default destination after sign-in when no safe `next` path is supplied. */
export const DEFAULT_POST_SIGN_IN_PATH = "/";

const AUTH_ROUTE_PATHS = new Set(["/signin", "/signup"]);
const PLACEHOLDER_ORIGIN = "https://caterpro.invalid";
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;

/**
 * Resolves the post-sign-in destination from a `next` query value.
 *
 * Only same-origin absolute paths are accepted. External URLs, protocol-relative
 * URLs, backslash tricks, malformed values and the auth pages themselves fall
 * back to `/` so the redirect can never leave the site or loop.
 */
export function resolvePostSignInPath(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_POST_SIGN_IN_PATH;

  const value = raw.trim();
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    CONTROL_CHARACTERS.test(value)
  ) {
    return DEFAULT_POST_SIGN_IN_PATH;
  }

  try {
    const url = new URL(value, PLACEHOLDER_ORIGIN);
    if (url.origin !== PLACEHOLDER_ORIGIN) return DEFAULT_POST_SIGN_IN_PATH;
    if (AUTH_ROUTE_PATHS.has(url.pathname)) return DEFAULT_POST_SIGN_IN_PATH;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_POST_SIGN_IN_PATH;
  }
}

/**
 * Builds an auth page URL, carrying a safe `next` path and the sign-up
 * `registered` notice. The default destination `/` is omitted from the URL.
 */
export function authPageHref(
  pathname: "/signin" | "/signup",
  options: { next?: string | null; registered?: boolean } = {},
): string {
  const params = new URLSearchParams();
  if (options.registered) params.set("registered", "1");
  const next = resolvePostSignInPath(options.next);
  if (next !== DEFAULT_POST_SIGN_IN_PATH) params.set("next", next);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

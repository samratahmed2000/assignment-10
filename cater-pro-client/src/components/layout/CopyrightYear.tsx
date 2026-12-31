import { cacheLife } from "next/cache";

/**
 * Renders the current copyright year. The value is captured in the cached
 * static shell and revalidated daily, so the public layout can prerender
 * without reading the current time on every request.
 */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

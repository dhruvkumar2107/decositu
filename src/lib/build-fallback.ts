import { unstable_cache } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

/**
 * For database reads on cached (ISR) pages.
 *
 * During `next build` without a reachable database, return `fallback` so the build succeeds,
 * and expire that prerender almost immediately so the first visits replace it with real data.
 * At runtime, rethrow: a failed revalidation then keeps serving the last good page instead of
 * caching an empty one.
 */
export async function buildFallback<T>(error: unknown, fallback: T): Promise<T> {
  if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
  await unstable_cache(async () => true, ["build-fallback"], { revalidate: 1 })();
  return fallback;
}

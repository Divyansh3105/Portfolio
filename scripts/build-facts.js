// Values the build derives itself: the public repo count and image cache keys.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const GITHUB_USER = "Divyansh3105";

// Used when GitHub is unreachable or rate-limited; a slightly stale count beats a failed build.
const FALLBACK_REPO_COUNT = 26;

// The build runs Vite twice (client, SSR) in separate processes. Caching the
// answer keeps both passes agreeing, so prerendered HTML matches the client.
const CACHE = resolve(ROOT, "node_modules/.cache/build-facts.json");
const CACHE_TTL_MS = 10 * 60 * 1000;

async function readCache() {
  try {
    const { at, count } = JSON.parse(await readFile(CACHE, "utf8"));
    return Date.now() - at < CACHE_TTL_MS ? count : null;
  } catch {
    return null;
  }
}

async function writeCache(count) {
  try {
    await mkdir(resolve(ROOT, "node_modules/.cache"), { recursive: true });
    await writeFile(CACHE, JSON.stringify({ at: Date.now(), count }));
  } catch {
    // Not worth failing a build over.
  }
}

/** Public repository count, as GitHub currently reports it. */
export async function repoCount() {
  const cached = await readCache();
  if (cached !== null) return cached;

  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}`, {
      headers: { accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);

    const { public_repos: count } = await res.json();
    if (!Number.isInteger(count) || count < 1) {
      throw new Error(`implausible count: ${JSON.stringify(count)}`);
    }

    await writeCache(count);
    return count;
  } catch (error) {
    console.warn(
      `build-facts: using fallback repo count ${FALLBACK_REPO_COUNT} (${error.message})`,
    );
    return FALLBACK_REPO_COUNT;
  }
}

/** Short content hash of a public/ image, used as its og:image cache key. */
export async function ogCacheKey(file = "og.png") {
  const bytes = await readFile(resolve(ROOT, "public", file));
  return createHash("sha256").update(bytes).digest("hex").slice(0, 8);
}

export const ADVENIA_REPOSITORY_URL = "https://github.com/7source-org/advenia";

const REPOSITORY_API_URL = "https://api.github.com/repos/7source-org/advenia";

/**
 * Reads the star count at most once an hour. Returns null when GitHub does not answer, so the page can leave it out.
 * GITHUB_TOKEN is optional. Without it, GitHub limits the requests of each address, and hosting addresses are shared.
 */
export async function readStarCount(): Promise<number | null> {
    const token = process.env.GITHUB_TOKEN;
    try {
        const response = await fetch(REPOSITORY_API_URL, {
            headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(4000),
        });
        if (!response.ok) return null;
        const repository: { stargazers_count?: unknown } = await response.json();
        return typeof repository.stargazers_count === "number" ? repository.stargazers_count : null;
    } catch {
        return null;
    }
}

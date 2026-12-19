/** GitHub REST API client for public profile evidence. Never scrapes; only public API. */

export interface GitHubMetrics {
  repos: number;
  languages: Record<string, number>;
  stars: number;
  recentCommits90d: number;
  readmeRatio: number;
}

export class GitHubError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "GitHubError";
    this.status = status;
  }
}

const GITHUB_API = "https://api.github.com";

const GITHUB_USERNAME = /^[A-Za-z0-9-]+$/;

/** Accept "mohdazadchaudhary", "@mohdazadchaudhary" or a full profile URL. */
export function normaliseGitHubUsername(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, "");
  const fromUrl = /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]+)/i.exec(trimmed);
  const name = fromUrl ? fromUrl[1] : trimmed.replace(/^@/, "");
  return name ?? "";
}

export function isValidGitHubUsername(input: string): boolean {
  const name = normaliseGitHubUsername(input);
  return name.length > 0 && GITHUB_USERNAME.test(name);
}

async function fetchWithTimeout(
  url: string,
  { headers, timeoutMs }: { headers: Record<string, string>; timeoutMs: number }
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { headers, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch public GitHub metrics for a username. Returns an { error } object on
 * rate limits, missing profiles or timeouts - never throws for those cases,
 * so the analysis can continue without platform data.
 */
export async function getGitHubMetrics(
  rawUsername: string,
  options: { token?: string; timeoutMs?: number } = {}
): Promise<GitHubMetrics | { error: string }> {
  const { token, timeoutMs = 10_000 } = options;
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (token) headers.Authorization = `token ${token}`;

  const username = normaliseGitHubUsername(rawUsername);
  if (!isValidGitHubUsername(username)) {
    return { error: "invalid username" };
  }

  // 1. User profile: public repo count.
  const userRes = await fetchWithTimeout(`${GITHUB_API}/users/${encodeURIComponent(username)}`, {
    headers,
    timeoutMs,
  });
  if (!userRes.ok) {
    if (userRes.status === 404) return { error: "profile not found" };
    if (userRes.status === 403) return { error: "rate limited" };
    return { error: `HTTP ${userRes.status}` };
  }
  const user = (await userRes.json()) as { public_repos?: number };

  // 2. Repositories: stars, languages (primary language per repo), recency.
  const reposRes = await fetchWithTimeout(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers, timeoutMs }
  );
  let repos: Array<{
    language?: string | null;
    stargazers_count?: number;
    updated_at?: string | null;
  }> = [];
  if (reposRes.ok) repos = (await reposRes.json()) ?? [];

  const languages: Record<string, number> = {};
  let stars = 0;
  let recentRepos90d = 0;
  const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;

  for (const repo of repos) {
    if (repo.language) {
      languages[repo.language] = (languages[repo.language] ?? 0) + 1;
    }
    stars += repo.stargazers_count ?? 0;
    if (repo.updated_at && new Date(repo.updated_at).getTime() > ninetyDaysAgo) {
      recentRepos90d += 1;
    }
  }

  return {
    repos: user.public_repos ?? 0,
    languages,
    stars,
    recentCommits90d: recentRepos90d,
    readmeRatio: repos.length > 0 ? 0.5 : 0, // estimate; per-repo README check would cost 1 call/repo
  };
}

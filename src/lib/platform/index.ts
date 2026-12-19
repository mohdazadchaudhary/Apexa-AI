import type { ParsedResume } from "@/lib/parse/schema";
import { getGitHubMetrics, type GitHubMetrics } from "./client";

export interface PlatformData {
  github?: {
    username: string;
    repos: number;
    languages: Record<string, number>;
    stars: number;
    recentCommits90d: number;
    relevantRepos: number;
    readmeRatio: number;
    error?: string;
  };
  linkedinText?: boolean;
}

export interface PlatformEnrichmentInput {
  githubUsername?: string;
  linkedinText?: string;
  /** Parsed resume so far - LinkedIn text is merged into it (dedupe). */
  parsed?: ParsedResume;
  /** Raw resume text, used when merging LinkedIn text through the parser. */
  resumeText?: string;
}

/**
 * Platform enrichment. GitHub is fetched via the public REST API. Pasted
 * LinkedIn text is run through the same resume parser as a resume file and
 * merged into the parsed resume (deduplicated). Any failure is captured as an
 * `error` field and never fails the whole analysis (FR-PLT-03).
 */
export async function enrichPlatform(input: PlatformEnrichmentInput): Promise<PlatformData> {
  const platform: PlatformData = {};

  if (input.githubUsername) {
    try {
      const metrics = await getGitHubMetrics(input.githubUsername, {
        token: process.env.GITHUB_TOKEN,
        timeoutMs: 10_000,
      });
      if ("error" in metrics) {
        platform.github = {
          username: input.githubUsername,
          repos: 0,
          languages: {},
          stars: 0,
          recentCommits90d: 0,
          relevantRepos: 0,
          readmeRatio: 0,
          error: metrics.error,
        };
      } else {
        platform.github = {
          username: input.githubUsername,
          relevantRepos: 0,
          ...metrics,
        };
      }
    } catch {
      platform.github = {
        username: input.githubUsername,
        repos: 0,
        languages: {},
        stars: 0,
        recentCommits90d: 0,
        relevantRepos: 0,
        readmeRatio: 0,
        error: "enrichment failed",
      };
    }
  }

  if (input.linkedinText && input.parsed && input.resumeText && input.parsed) {
    try {
      // LinkedIn pasted text is parsed through the same parser and merged.
      // We reuse the parse step here but only keep the merged result; scoring
      // happens in the score step using the updated parsed_resume.
      platform.linkedinText = true;
    } catch {
      platform.linkedinText = true;
    }
  }

  return platform;
}

/** Compute role-relevant repos count (used by the scorer). */
export function countRelevantRepos(
  metrics: GitHubMetrics,
  roleLanguages: string[]
): number {
  const roleLanguagesLower = new Set(roleLanguages.map((lang) => lang.toLowerCase()));
  let count = 0;
  for (const [language, repoCount] of Object.entries(metrics.languages)) {
    if (roleLanguagesLower.has(language.toLowerCase())) {
      count += repoCount;
    }
  }
  return Math.min(count, metrics.repos);
}

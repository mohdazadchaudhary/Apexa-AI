/** Platform evidence shapes (docs/03-DATA-MODEL). Filled by the platform module in C7. */

export interface GitHubPlatformData {
  username: string;
  repos: number;
  languages: Record<string, number>;
  stars: number;
  recentCommits90d: number;
  relevantRepos?: number;
  readmeRatio: number;
  error?: string;
}

export interface PlatformData {
  github?: GitHubPlatformData;
  linkedinText?: boolean;
}

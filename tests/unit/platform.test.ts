import { describe, expect, it } from "vitest";

import type { Role } from "@/lib/config/schemas";
import { scorePlatform } from "@/lib/score/platform";
import { countRelevantRepos } from "@/lib/platform";
import { isValidGitHubUsername, normaliseGitHubUsername } from "@/lib/platform/client";

const role: Role = {
  id: "android-dev",
  title: "Android Developer",
  must_skills: ["Kotlin", "Android SDK", "Jetpack Compose", "Git"],
  good_skills: ["Room", "Retrofit", "MVVM", "Coroutines"],
  keywords: ["Material Design", "Play Store", "REST", "architecture", "mobile"],
  languages: ["Kotlin", "Java"],
  salary_lpa: [4, 12],
  work_mode: ["onsite", "hybrid"],
  typical_hours: "fixed",
  workload: "balanced",
};

describe("normaliseGitHubUsername", () => {
  it("accepts a plain username, an @handle and a profile URL", () => {
    expect(normaliseGitHubUsername("mohdazadchaudhary")).toBe("mohdazadchaudhary");
    expect(normaliseGitHubUsername("@mohdazadchaudhary")).toBe("mohdazadchaudhary");
    expect(normaliseGitHubUsername("https://github.com/mohdazadchaudhary")).toBe("mohdazadchaudhary");
    expect(normaliseGitHubUsername("github.com/mohdazadchaudhary/")).toBe("mohdazadchaudhary");
  });

  it("rejects empty or invalid input", () => {
    expect(isValidGitHubUsername("")).toBe(false);
    expect(isValidGitHubUsername("not a username!")).toBe(false);
    expect(isValidGitHubUsername("https://github.com/mohdazadchaudhary")).toBe(true);
  });
});

describe("countRelevantRepos", () => {
  it("sums repos in role languages", () => {
    const metrics = {
      repos: 10,
      languages: { Kotlin: 5, Java: 3, Python: 2 },
      stars: 0,
      recentCommits90d: 0,
      readmeRatio: 0,
    };
    expect(countRelevantRepos(metrics, role.languages)).toBe(8);
  });

  it("caps at total repos", () => {
    const metrics = {
      repos: 3,
      languages: { Kotlin: 10 },
      stars: 0,
      recentCommits90d: 0,
      readmeRatio: 0,
    };
    expect(countRelevantRepos(metrics, role.languages)).toBe(3);
  });
});

describe("scorePlatform", () => {
  it("computes the weighted platform score", () => {
    const github = {
      username: "azad",
      repos: 10,
      languages: { Kotlin: 3, Java: 2, Python: 5 },
      stars: 50,
      recentCommits90d: 30,
      relevantRepos: 3,
      readmeRatio: 1,
    };
    // relevantRepos = min(100, 3/3*100) = 100
    // activity = min(100, 30/30*100) = 100
    // quality = min(100, 1*100) = 100
    // languageMatch = (3+2)/(3+2+5)*100 = 50
    // 0.3*100 + 0.25*100 + 0.2*100 + 0.25*50 = 30+25+20+12.5 = 87.5 -> 88
    expect(scorePlatform(github, role)).toBe(88);
  });

  it("returns 0 when no GitHub data", () => {
    const github = {
      username: "empty",
      repos: 0,
      languages: {},
      stars: 0,
      recentCommits90d: 0,
      relevantRepos: 0,
      readmeRatio: 0,
    };
    expect(scorePlatform(github, role)).toBe(0);
  });
});

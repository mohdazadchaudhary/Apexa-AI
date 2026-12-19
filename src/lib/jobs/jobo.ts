/**
 * Jobo job-search API client (https://connect.jobo.world).
 * Server-only: the API key lives in JOBO_API_KEY and is never sent to the client.
 */

export interface JoboLocation {
  location: string;
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

export interface JoboCompensation {
  min?: number;
  max?: number;
  currency?: string;
  period?: string;
}

export interface JoboCompany {
  id?: string;
  name: string;
  logo_url?: string | null;
  website?: string | null;
}

export interface JoboJob {
  id: string;
  title: string;
  normalized_title?: string;
  company: JoboCompany;
  summary?: string;
  description?: string;
  listing_url?: string;
  apply_url?: string;
  locations?: JoboLocation[];
  compensation?: JoboCompensation | null;
  employment_type?: string;
  workplace_type?: string;
  experience_level?: string;
  date_posted?: string;
  created_at?: string;
}

export interface JoboSearchResult {
  jobs: JoboJob[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type JobsErrorCode = "JOBS_NOT_CONFIGURED" | "JOBS_UNAVAILABLE";

export class JobsError extends Error {
  readonly code: JobsErrorCode;

  constructor(code: JobsErrorCode, message: string) {
    super(message);
    this.name = "JobsError";
    this.code = code;
  }
}

const API_BASE = "https://connect.jobo.world/api/jobs";

export interface SearchJobsParams {
  query: string;
  page?: number;
  pageSize?: number;
  timeoutMs?: number;
}

export async function searchJobs({
  query,
  page = 1,
  pageSize = 10,
  timeoutMs = 10_000,
}: SearchJobsParams): Promise<JoboSearchResult> {
  const apiKey = process.env.JOBO_API_KEY;
  if (!apiKey) {
    throw new JobsError("JOBS_NOT_CONFIGURED", "JOBO_API_KEY is not set.");
  }

  const url = new URL(API_BASE);
  url.searchParams.set("q", query);
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(Math.min(Math.max(pageSize, 1), 50)));

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new JobsError(
      "JOBS_UNAVAILABLE",
      timedOut ? "The job search timed out." : "Could not reach the job search."
    );
  }

  if (!response.ok) {
    throw new JobsError("JOBS_UNAVAILABLE", `Job search failed (${response.status}).`);
  }

  const data = (await response.json()) as {
    jobs?: JoboJob[];
    total?: number;
    page?: number;
    page_size?: number;
    total_pages?: number;
  };

  return {
    jobs: data.jobs ?? [],
    total: data.total ?? 0,
    page: data.page ?? page,
    pageSize: data.page_size ?? pageSize,
    totalPages: data.total_pages ?? 1,
  };
}

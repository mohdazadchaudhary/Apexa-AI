export interface Progress {
  step: number;
  total: number;
  label: string;
}

const TOTAL = 8;

const BY_STATUS: Record<string, [number, string]> = {
  queued: [0, "Waiting to start"],
  extracting: [1, "Reading your resume"],
  parsing: [2, "Understanding your profile"],
  enriching: [3, "Checking platforms"],
  scoring: [4, "Scoring your profile"],
  suggesting: [6, "Writing suggestions"],
  completed: [8, "Done"],
  failed: [0, "Something went wrong"],
};

export function progressFor(status: string): Progress {
  const [step, label] = BY_STATUS[status] ?? [0, "Waiting to start"];
  return { step, total: TOTAL, label };
}

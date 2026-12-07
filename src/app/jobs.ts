export interface Job {
  id: string;
  title: string;
  company: string;
  via: 'Agency' | 'Direct' | 'Platform';
  location: string;
  /** Search scope; optional so older data stays valid. */
  region?: Region;
  mode: string;
  modeNote: string;
  contract: string;
  contractNote: string;
  salary: string;
  posted: string;
  stack: string;
  kind: 'Frontend' | 'Adjacent';
  source: string;
  url: string;
  notes: string;
  clearance: string;
  clearanceNote: string;
  firstSeen: string;
  closedAt?: string;
  closedReason?: string;
  /** Expected use of AI tools in the job, 0-5, judged from the posting text. */
  aiLevel?: number;
  aiNote?: string;
  /** Quote of where the posting mentions Claude; absent when it doesn't. */
  claudeMention?: string;
  /**
   * Subjective percentage of how well the site owner's CV matches this job.
   * 0 = very poor, 100 = very good. Omitted when the role has not been scored.
   */
  cvMatch?: number;
  /** Short explanation of `cvMatch`. Omitted when there is no score, or no note. */
  cvMatchNote?: string;
}
export type Region = 'north-west' | 'remote-uk';
export const REGION_LABEL: Record<Region, string> = {
  'north-west': 'North West',
  'remote-uk': 'Remote UK',
};

/** Labels for aiLevel (0 = posting doesn't say). */
export const AI_LABEL = [
  'AI: not stated',
  'No AI / not allowed',
  'AI optional',
  'AI-assisted',
  'AI-first',
  'Agent-led',
];

export interface JobsFile {
  updatedAt: string;
  region?: string;
  sources: {
    searched: string[];
    blocked?: string[];
    counts?: Record<string, number>;
    verifiedOn?: string;
    notes?: string;
  };
  newSinceLastRun?: string[];
  jobs: Job[];
  closed?: Job[];
}
/**
 * Order two jobs by CV match. `'desc'` is best first; `'asc'` is worst first.
 * A job with no finite score sorts after every scored job in both directions.
 * Equal scores (including both unscored) return 0 so the caller can tie-break.
 */
export function compareCvMatch(a: Job, b: Job, direction: 'asc' | 'desc'): number {
  const score = (job: Job): number | undefined =>
    typeof job.cvMatch === 'number' && Number.isFinite(job.cvMatch) ? job.cvMatch : undefined;
  const av = score(a);
  const bv = score(b);
  if (av === undefined || bv === undefined) {
    if (av === undefined && bv === undefined) return 0;
    return av === undefined ? 1 : -1;
  }
  return direction === 'asc' ? av - bv : bv - av;
}

/** Annual equivalent for sorting; day rates × 220 working days. -1 when no figure is given. */
export function salaryValue(s: string): number {
  const m = s.replace(/,/g, '').match(/£(\d+)/);
  if (!m) return -1;
  const n = Number(m[1]);
  return /\/day/i.test(s) ? n * 220 : n;
}

export const NEW_WINDOW_MS = 24 * 60 * 60 * 1000;
/** True when the posting was first discovered within the last 24 hours of `now`. */
export function isNew(job: Job, now: number): boolean {
  const t = Date.parse(job.firstSeen);
  return Number.isFinite(t) && now - t >= 0 && now - t < NEW_WINDOW_MS;
}

export type Domain =
  | 'information-protection'
  | 'dlp-retention'
  | 'risk-management';

export const DOMAINS: Domain[] = [
  'information-protection',
  'dlp-retention',
  'risk-management',
];

/**
 * Human-readable domain names shown in the UI. These are the three SC-401
 * skill areas (keep the slug keys in sync with the `Domain` union above, the
 * DB `questions_domain_chk` constraint, and exams.config.json).
 */
export const DOMAIN_LABELS: Record<Domain, string> = {
  'information-protection': 'Information Protection',
  'dlp-retention': 'Data Loss Prevention & Retention',
  'risk-management': 'Risks, Alerts & Activities',
};

export type OptionLetter = 'A' | 'B' | 'C' | 'D';

/**
 * A and B are always present; C and D are optional so that two-way
 * true/false items can use the same shape as four-option questions.
 * Render whichever keys exist rather than assuming all four.
 */
export type McqOptions = { A: string; B: string; C?: string; D?: string };

/**
 * The correct answer(s) for an MCQ. A single letter is a classic single-answer
 * question; an array of 2+ letters is a multi-select ("choose all that apply").
 * The array form is how SC-401 "choose N" items are represented — same `mcq`
 * type and data pipeline, with the renderer switching to checkboxes.
 */
export type McqCorrect = OptionLetter | OptionLetter[];

/** True when an item is multi-select (its `correct` is an array of 2+ letters). */
export function isMultiSelect(correct: McqCorrect): correct is OptionLetter[] {
  return Array.isArray(correct);
}

/** The correct answer(s) as an array, whether the item is single or multi. */
export function correctLetters(correct: McqCorrect): OptionLetter[] {
  return Array.isArray(correct) ? correct : [correct];
}

/**
 * Grade a selection against the key. Single-answer: the one chosen letter must
 * match. Multi-select: the chosen set must equal the correct set exactly —
 * every correct letter chosen and no extra ones (no partial credit).
 */
export function gradeMcq(correct: McqCorrect, selected: OptionLetter[]): boolean {
  const key = correctLetters(correct);
  return key.length === selected.length && key.every((l) => selected.includes(l));
}

export interface McqContent {
  /**
   * Optional situational setup shown above the question. SC-401 is
   * scenario-heavy, so most items describe a context ("Your organization
   * uses Microsoft Purview… users report…") and then ask a precise question.
   * Leave unset for plain definitional items.
   */
  scenario?: string;
  question: string;
  options: McqOptions;
  /** A single letter (single-answer) or an array of 2+ letters (multi-select). */
  correct: McqCorrect;
  explanation: string;
}

export type CodeReviewSubMode = 'find-the-bug' | 'what-does-this-do' | 'fill-the-blank';
export type CodeReviewLanguage = 'python' | 'sql' | 'kql' | 'json';

export interface CodeReviewContent {
  sub_mode: CodeReviewSubMode;
  language: CodeReviewLanguage;
  snippet: string;
  prompt: string;
  options: { A: string; B: string; C: string; D: string };
  correct: OptionLetter;
  explanation: string;
}

export interface BaseQuestion {
  id: string;
  type: 'mcq' | 'code-review';
  domain: Domain;
  /** The module / topic the item was authored from. */
  topic: string;
  difficulty: 1 | 2 | 3;
  /**
   * Free-form labels written by the importer. Recognised prefixes:
   * `module:<slug>`, `path:<id>` (every path the module belongs to), and
   * `primary-path:<id>` (the one worth showing).
   */
  tags?: string[];
}

/**
 * Learning paths, mirroring exams.config.json → learningPaths. Kept here
 * because the frontend does not read the config at runtime; if you add a
 * path there, add it here too. Placeholders — replace per subject.
 */
export const LEARNING_PATHS: Record<string, string> = {
  ip: 'Implement Microsoft Purview Information Protection',
  dlp: 'Implement and manage Microsoft Purview Data Loss Prevention',
  retention: 'Implement and manage Microsoft 365 retention and recovery',
  irm: 'Implement and manage Microsoft Purview Insider Risk Management',
  ai: 'Secure AI interactions and environments with Microsoft Purview',
};

/**
 * Id of the primary learning path for an item, if it declares one the
 * frontend knows a title for. An unrecognised id reads as no path rather than
 * as a path with a blank name.
 */
export function primaryLearningPathId(tags: string[] | undefined): string | null {
  const tag = tags?.find((t) => t.startsWith('primary-path:'));
  if (!tag) return null;
  const id = tag.slice('primary-path:'.length);
  return id in LEARNING_PATHS ? id : null;
}

/** Title of the primary learning path for an item, if it declares one. */
export function primaryLearningPath(tags: string[] | undefined): string | null {
  const id = primaryLearningPathId(tags);
  return id ? LEARNING_PATHS[id]! : null;
}

export interface McqQuestion extends BaseQuestion {
  type: 'mcq';
  content: McqContent;
}

export interface CodeReviewQuestion extends BaseQuestion {
  type: 'code-review';
  content: CodeReviewContent;
}

export type Question = McqQuestion | CodeReviewQuestion;

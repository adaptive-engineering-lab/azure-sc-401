import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchQuestions } from '../lib/questions/fetch';
import { MIXED_QUIZ_LENGTH, pickRandom } from '../lib/questions/pick';
import { DOMAIN_LABELS, isMultiSelect, correctLetters, gradeMcq } from '../lib/questions/types';
import type { McqQuestion, Domain, OptionLetter } from '../lib/questions/types';
import { useAppStore } from '../lib/store';
import { computeNextReview } from '../lib/spacing';
import { ROUTES } from '../lib/routes';
import { CODE_REVIEW_ENABLED } from '../lib/features';
import { SourceLine } from '../components/SourceLine';
import { useAuth } from '../lib/auth/AuthProvider';

const ALL_OPTIONS = ['A', 'B', 'C', 'D'] as const;
type Letter = OptionLetter;

/**
 * Options C and D are absent on two-way true/false items, so render only the
 * letters this question actually carries rather than a fixed four.
 */
function presentOptions(options: McqQuestion['content']['options']): Letter[] {
  return ALL_OPTIONS.filter((letter) => typeof options[letter] === 'string' && options[letter] !== '');
}

interface Answer {
  questionId: string;
  domain: Domain;
  /** Single or multi-select graded to one boolean; set-equality for multi. */
  isCorrect: boolean;
  elapsedSeconds: number;
}

export default function QuizSessionPage() {
  const [params] = useSearchParams();
  const topic = params.get('topic');
  // A module quiz runs every question in the module, shuffled.
  const count = topic ? Infinity : MIXED_QUIZ_LENGTH;

  const [questions, setQuestions] = useState<McqQuestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  // Letters the learner has picked for the current question. Single-answer
  // items submit on the first click (a one-element selection); multi-select
  // items accumulate picks until the learner presses Submit.
  const [selected, setSelected] = useState<Letter[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const questionStartedAt = useRef<number>(Date.now());
  const startedAt = useMemo(() => Date.now(), []);

  const progress = useAppStore((s) => s.progress);
  const recordRating = useAppStore((s) => s.recordRating);
  const recordSession = useAppStore((s) => s.recordSession);
  const addXp = useAppStore((s) => s.addXp);
  const bumpStreak = useAppStore((s) => s.bumpStreakIfDue);
  const { user } = useAuth();

  useEffect(() => {
    let cancelled = false;
    fetchQuestions({ type: 'mcq', topic: topic ?? undefined })
      .then((all) => {
        if (cancelled) return;
        if (all.length === 0) {
          setError('No questions match those settings.');
          setQuestions([]);
          return;
        }
        const picked = pickRandom(all as McqQuestion[], count);
        setQuestions(picked);
        questionStartedAt.current = Date.now();
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [topic, count]);

  if (error) {
    return (
      <section className="mx-auto w-full max-w-2xl">
        <p className="text-error">{error}</p>
        <Link to={ROUTES.quiz} className="mt-4 inline-flex rounded-md bg-bg-elevated px-4 py-2 text-sm">
          ← Back
        </Link>
      </section>
    );
  }

  if (!questions) return <p className="text-fg-muted">Loading…</p>;
  if (questions.length === 0) return null;

  if (idx >= questions.length) {
    return <ResultsScreen answers={answers} totalElapsed={Math.round((Date.now() - startedAt) / 1000)} />;
  }

  const q = questions[idx]!;
  const multi = isMultiSelect(q.content.correct);
  const correct = correctLetters(q.content.correct);

  function grade(sel: Letter[]) {
    if (showFeedback || sel.length === 0) return;
    const elapsed = Math.round((Date.now() - questionStartedAt.current) / 1000);
    const isCorrect = gradeMcq(q.content.correct, sel);
    setSelected(sel);
    setShowFeedback(true);
    const entry = progress[q.id];
    const priorCorrect = entry?.timesCorrect ?? 0;
    const rating = isCorrect ? 'correct' : 'missed';
    recordRating({
      questionId: q.id,
      rating,
      nextReview: computeNextReview({ rating, priorTimesCorrect: priorCorrect }),
    });
    setAnswers((a) => [...a, { questionId: q.id, domain: q.domain, isCorrect, elapsedSeconds: elapsed }]);
  }

  function onOptionClick(letter: Letter) {
    if (showFeedback) return;
    if (multi) {
      // Toggle the letter; feedback waits for the Submit button.
      setSelected((s) => (s.includes(letter) ? s.filter((l) => l !== letter) : [...s, letter]));
    } else {
      // Single-answer: the click is the submission.
      grade([letter]);
    }
  }

  function nextQuestion() {
    setShowFeedback(false);
    setSelected([]);
    questionStartedAt.current = Date.now();
    if (idx + 1 < questions!.length) {
      setIdx(idx + 1);
    } else {
      // Finish session
      const correctCount = answers.filter((a) => a.isCorrect).length;
      const scorePct = Math.round((correctCount / questions!.length) * 100);
      const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
      addXp(correctCount * 10 + 50);
      recordSession({
        mode: 'mcq',
        topic,
        scorePct,
        durationSeconds,
        questionCount: questions!.length,
        correctCount,
        ownerId: user?.id ?? null,
      });
      bumpStreak();
      setIdx(idx + 1);
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span>
          Q {idx + 1} / {questions.length}
        </span>
        {multi && <span className="text-fg-muted">Select all that apply</span>}
      </div>
      <div
        className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-divider"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={idx + 1}
      >
        <div className="h-full bg-accent transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
      </div>

      {q.content.scenario && (
        <div className="mb-3 whitespace-pre-line rounded-md bg-bg-elevated/60 p-3 text-sm leading-relaxed text-fg-muted">
          {q.content.scenario}
        </div>
      )}
      <h2 className="text-lg font-medium leading-snug">{q.content.question}</h2>

      <div className="mt-4 grid gap-2">
        {presentOptions(q.content.options).map((letter) => {
          const text = q.content.options[letter]!;
          const picked = selected.includes(letter);
          let cls = 'bg-bg-elevated text-fg';
          if (showFeedback) {
            if (correct.includes(letter)) cls = 'bg-success/20 text-success ring-1 ring-success';
            else if (picked) cls = 'bg-error/20 text-error ring-1 ring-error';
          } else if (multi && picked) {
            cls = 'bg-accent/15 text-fg ring-1 ring-accent';
          }
          return (
            <button
              key={letter}
              type="button"
              disabled={showFeedback}
              aria-pressed={multi ? picked : undefined}
              onClick={() => onOptionClick(letter)}
              className={`flex items-start gap-3 rounded-md px-4 py-3 text-left text-sm font-medium ${cls}`}
            >
              <span className="font-bold">{letter}.</span>
              <span className="flex-1">{text}</span>
              {multi && !showFeedback && (
                <span className="text-xs text-fg-muted">{picked ? '✓' : ''}</span>
              )}
            </button>
          );
        })}
      </div>

      {multi && !showFeedback && (
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={() => grade(selected)}
          className="mt-3 w-full rounded-md bg-accent px-4 py-2 font-semibold text-accent-fg disabled:opacity-50"
        >
          Submit answer
        </button>
      )}

      {showFeedback && (
        <div className="mt-4 rounded-md bg-bg-elevated p-4">
          <p className="text-sm">
            <strong>{gradeMcq(q.content.correct, selected) ? 'Correct.' : 'Not quite.'}</strong>{' '}
            {q.content.explanation}
          </p>
          <SourceLine topic={q.topic} tags={q.tags} />
          <button
            type="button"
            onClick={nextQuestion}
            className="mt-4 w-full rounded-md bg-accent px-4 py-2 font-semibold text-accent-fg"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

function ResultsScreen({ answers, totalElapsed }: { answers: Answer[]; totalElapsed: number }) {
  const correct = answers.filter((a) => a.isCorrect).length;
  const total = answers.length;
  const scorePct = Math.round((correct / total) * 100);
  const byDomain = computeDomainBreakdown(answers);

  return (
    <section className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-bold">Results</h1>
      <p className="mt-1 text-fg-muted">
        {correct} of {total} correct — {scorePct}% in {Math.max(1, Math.round(totalElapsed / 60))} min
      </p>

      <div className="mt-6 rounded-lg bg-bg-elevated p-4">
        <h2 className="text-sm font-semibold">By domain</h2>
        <ul className="mt-3 space-y-2">
          {byDomain.map((row) => (
            <li key={row.domain} className="flex items-center justify-between text-sm">
              <span>{DOMAIN_LABELS[row.domain]}</span>
              <span className={row.weak ? 'text-warning' : 'text-fg-muted'}>
                {row.correct}/{row.total} — {row.pct}%{row.weak ? ' · weak' : ''}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {(() => {
        const weakDomains = byDomain.filter((r) => r.weak).map((r) => r.domain);
        if (!CODE_REVIEW_ENABLED || weakDomains.length === 0) return null;
        const href = `${ROUTES.codeReview}?domains=${weakDomains.join(',')}`;
        return (
          <Link
            to={href}
            className="mt-4 block rounded-lg bg-warning/10 p-4 ring-1 ring-warning"
          >
            <p className="text-sm font-semibold text-warning">Review missed →</p>
            <p className="mt-1 text-xs text-fg-muted">
              Open a code-review session pre-filtered to your weak {weakDomains.length === 1 ? 'domain' : 'domains'}:{' '}
              {weakDomains.map((d) => DOMAIN_LABELS[d]).join(', ')}.
            </p>
          </Link>
        );
      })()}

      <div className="mt-6 flex gap-2">
        <Link to={ROUTES.quiz} className="flex-1 rounded-md bg-bg-elevated px-4 py-3 text-center font-medium">
          Another quiz
        </Link>
        <Link to={ROUTES.home} className="flex-1 rounded-md bg-accent px-4 py-3 text-center font-semibold text-accent-fg">
          Home
        </Link>
      </div>
    </section>
  );
}

export interface DomainRow {
  domain: Domain;
  total: number;
  correct: number;
  pct: number;
  weak: boolean;
}

export function computeDomainBreakdown(answers: Answer[]): DomainRow[] {
  const map = new Map<Domain, { total: number; correct: number }>();
  for (const a of answers) {
    const prev = map.get(a.domain) ?? { total: 0, correct: 0 };
    prev.total += 1;
    if (a.isCorrect) prev.correct += 1;
    map.set(a.domain, prev);
  }
  const rows: DomainRow[] = [];
  for (const [domain, v] of map) {
    const pct = Math.round((v.correct / v.total) * 100);
    rows.push({ domain, total: v.total, correct: v.correct, pct, weak: pct < 60 });
  }
  return rows;
}

import { Award, CheckCircle2, Copy, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { JEWELRY_QUIZ_QUESTIONS } from '../data/quiz.ts';
import type { Coupon, QuizResult, UserProfile } from '../types.ts';
import type { AppView } from './Header.tsx';

interface QuizViewProps {
  user: UserProfile | null;
  authToken: string | null;
  onQuizCompleted: (result: QuizResult, coupon: Coupon | null) => void;
  onNavigate: (view: AppView) => void;
}

interface QuizBreakdownItem {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export function QuizView({
  user,
  authToken,
  onQuizCompleted,
  onNavigate,
}: QuizViewProps) {
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => JEWELRY_QUIZ_QUESTIONS.map(() => null)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<{
    result: QuizResult;
    coupon: Coupon | null;
    breakdown: QuizBreakdownItem[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const allAnswered = answers.every((a) => a !== null);

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submission) return;
    setAnswers((prev) => prev.map((v, idx) => (idx === qIdx ? optIdx : v)));
  };

  const handleSubmit = async () => {
    if (!allAnswered || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not evaluate quiz.');
        setSubmitting(false);
        return;
      }
      setSubmission(data);
      onQuizCompleted(data.result, data.coupon);
    } catch {
      setError('Network error while submitting quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setAnswers(JEWELRY_QUIZ_QUESTIONS.map(() => null));
    setSubmission(null);
    setError(null);
    setCopied(false);
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DCCB] pb-6">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
          South Indian Bridal Heritage Challenge
        </p>
        <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
          Jewelry Heritage Quiz &amp; 10% Privilege Coupon
        </h1>
        <p className="mt-2 text-sm text-[#5A4A42]">
          Score 4 or more out of 6 to unlock an exclusive 10% wedding discount coupon.{' '}
          {user
            ? 'Your earned coupon will be saved automatically to your Dashboard.'
            : 'Sign in or register to save earned coupons permanently to your Dashboard.'}
        </p>
      </div>

      {submission && (
        <div
          className={`rounded-lg border p-6 sm:p-8 space-y-4 ${
            submission.result.passed
              ? 'bg-white border-[#B5882B]'
              : 'bg-white border-[#E6DCCB]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award
                className={`w-8 h-8 shrink-0 ${
                  submission.result.passed ? 'text-[#B5882B]' : 'text-[#6B5A50]'
                }`}
              />
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                  {submission.result.passed
                    ? 'Congratulations! Bridal Privilege Unlocked'
                    : 'Almost There — Try Once More'}
                </h2>
                <p className="text-sm text-[#5A4A42] tabular-nums">
                  Your Score: {submission.result.score} / {submission.result.totalQuestions}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#DFD3C0] rounded-md hover:bg-[#FAF7F2]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
          </div>

          {submission.coupon && (
            <div className="bg-[#FAF7F2] border border-[#E6DCCB] rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#6B5A50]">10% Discount Coupon Code</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-[#5C1222]">
                  {submission.coupon.code}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(submission.coupon!.code)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#DFD3C0] bg-white rounded-md hover:bg-[#F3EDE2]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout')}
                  className="px-4 py-2 text-xs font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18]"
                >
                  Use at Checkout
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-6">
        {JEWELRY_QUIZ_QUESTIONS.map((q, qIdx) => {
          const itemBreakdown = submission?.breakdown[qIdx];
          return (
            <div
              key={q.id}
              className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-[#1E1612]">
                  {qIdx + 1}. {q.question}
                </h2>
                {itemBreakdown && (
                  <span className="shrink-0">
                    {itemBreakdown.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#1B5E3A]" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#9B1C2E]" />
                    )}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, optIdx) => {
                  const isSelected = answers[qIdx] === optIdx;
                  const isCorrectOpt = itemBreakdown && itemBreakdown.correctIndex === optIdx;
                  const isWrongSelected =
                    itemBreakdown && isSelected && !itemBreakdown.isCorrect;

                  let styleClass =
                    'bg-[#FAF7F2] border-[#DFD3C0] text-[#1E1612] hover:bg-[#F3EDE2]';
                  if (isCorrectOpt) {
                    styleClass = 'bg-[#EDF7F1] border-[#1B5E3A] text-[#1B5E3A] font-medium';
                  } else if (isWrongSelected) {
                    styleClass = 'bg-[#FDF2F3] border-[#9B1C2E] text-[#9B1C2E]';
                  } else if (isSelected) {
                    styleClass = 'bg-[#5C1222] border-[#5C1222] text-[#FAF7F2] font-medium';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(submission)}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`px-4 py-3 text-sm text-left rounded-md border transition-colors ${styleClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {itemBreakdown && (
                <p className="text-xs text-[#5A4A42] pt-2 border-t border-[#F0E8DA]">
                  {itemBreakdown.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="p-3 text-xs text-[#9B1C2E] bg-[#FDF2F3] border border-[#F5C6CB] rounded-md">
          {error}
        </div>
      )}

      {!submission && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-[#6B5A50] tabular-nums">
            Answered {answers.filter((a) => a !== null).length} of {JEWELRY_QUIZ_QUESTIONS.length}
          </p>
          <button
            type="button"
            disabled={!allAnswered || submitting}
            onClick={() => void handleSubmit()}
            className="px-6 py-3 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Grading Quiz...' : 'Submit Quiz & Unlock 10% Coupon'}
          </button>
        </div>
      )}
    </div>
  );
}

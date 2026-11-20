import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import { LEARNING_LESSONS } from '../data/lessons';

export const LearningHubPage: React.FC = () => {
  const { workspace, recordLessonCompletion, showToast } = useResearch();

  const [selectedLessonId, setSelectedLessonId] = useState<string>(LEARNING_LESSONS[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedLessons, setSubmittedLessons] = useState<Record<string, boolean>>({});
  const [quizError, setQuizError] = useState<string | null>(null);

  const activeLesson = useMemo(
    () => LEARNING_LESSONS.find((l) => l.id === selectedLessonId) || LEARNING_LESSONS[0],
    [selectedLessonId]
  );

  const completedCount = useMemo(
    () =>
      LEARNING_LESSONS.filter((l) => workspace.lessonProgress[l.id]?.completed).length,
    [workspace.lessonProgress]
  );

  const progressPercentage = Math.round((completedCount / LEARNING_LESSONS.length) * 100);

  const isQuizSubmitted = Boolean(submittedLessons[activeLesson.id]);
  const savedResult = workspace.lessonProgress[activeLesson.id];

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isQuizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    setQuizError(null);
  };

  const handleSubmitQuiz = () => {
    const unanswered = activeLesson.quiz.some(
      (q) => selectedAnswers[q.id] === undefined
    );
    if (unanswered) {
      setQuizError('Please select an answer for all three questions before submitting.');
      return;
    }

    let score = 0;
    for (const q of activeLesson.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) score += 1;
    }

    setSubmittedLessons((prev) => ({ ...prev, [activeLesson.id]: true }));
    recordLessonCompletion({
      lessonId: activeLesson.id,
      completed: true,
      score,
      totalQuestions: activeLesson.quiz.length,
      lastAttemptAt: new Date().toISOString(),
    });
    showToast(
      `Lesson ${activeLesson.number} quiz submitted: ${score}/${activeLesson.quiz.length}.`
    );
  };

  const handleRetryQuiz = () => {
    setSubmittedLessons((prev) => ({ ...prev, [activeLesson.id]: false }));
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      for (const q of activeLesson.quiz) {
        delete next[q.id];
      }
      return next;
    });
    setQuizError(null);
  };

  const currentScore = useMemo(() => {
    if (!isQuizSubmitted) return null;
    let score = 0;
    for (const q of activeLesson.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) score += 1;
    }
    return score;
  }, [isQuizSubmitted, activeLesson, selectedAnswers]);

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Interactive Scientific Literacy Curriculum"
        title="Learning Hub"
        description="Complete ten structured lessons covering sources, peer review, bias, variables, reproducibility, and misinformation—each paired with a 3-question comprehension quiz."
      />

      {/* Real Learning Progress Bar */}
      <section
        aria-label="Learning progress"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center text-[#0F766E] dark:text-[#A7F3D0]">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#102A43] dark:text-white">
              Your Actual Quiz Progress
            </div>
            <div className="text-xs text-[#627D98] dark:text-slate-300 font-mono-tabular">
              {completedCount} of {LEARNING_LESSONS.length} lessons completed ({progressPercentage}%)
            </div>
          </div>
        </div>
        <div className="w-full sm:w-72">
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0F766E] dark:bg-[#A7F3D0] transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 10 Lessons Navigation */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-3 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-[#627D98] dark:text-slate-400">
            All 10 Lessons
          </div>
          {LEARNING_LESSONS.map((lesson) => {
            const active = lesson.id === activeLesson.id;
            const prog = workspace.lessonProgress[lesson.id];
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  setSelectedLessonId(lesson.id);
                  setQuizError(null);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                  active
                    ? 'bg-[#0F766E] text-white font-semibold'
                    : 'text-[#243B53] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="truncate">
                  <span className="font-mono-tabular mr-1.5">
                    {String(lesson.number).padStart(2, '0')}.
                  </span>
                  {lesson.title}
                </span>
                {prog?.completed && (
                  <span
                    className={`font-mono-tabular text-xs shrink-0 ${
                      active ? 'text-[#A7F3D0]' : 'text-[#0F766E] dark:text-[#A7F3D0]'
                    }`}
                  >
                    {prog.score}/{prog.totalQuestions}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Right: Active Lesson Content + 3-Question Quiz */}
        <article className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 sm:p-8 space-y-6">
          <header className="border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="text-xs font-medium text-[#0F766E] dark:text-[#A7F3D0]">
              Lesson {activeLesson.number} of {LEARNING_LESSONS.length} ·{' '}
              {activeLesson.estimatedMinutes} min read
              {savedResult?.completed
                ? ` · Last saved quiz score: ${savedResult.score}/${savedResult.totalQuestions}`
                : ''}
            </div>
            <h2 className="text-2xl font-bold text-[#102A43] dark:text-white mt-1">
              {activeLesson.title}
            </h2>
          </header>

          <div className="space-y-5 text-sm leading-relaxed text-[#243B53] dark:text-slate-200">
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#627D98] dark:text-slate-400 mb-1">
                Learning Objective
              </h3>
              <p className="font-medium text-[#102A43] dark:text-white">
                {activeLesson.learningObjective}
              </p>
            </section>

            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#627D98] dark:text-slate-400 mb-1">
                Simple Explanation
              </h3>
              <p>{activeLesson.simpleExplanation}</p>
            </section>

            <section className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200 dark:border-slate-800 p-4">
              <h3 className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-1">
                Scientific Example
              </h3>
              <p>{activeLesson.scientificExample}</p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200 dark:border-slate-800 p-4">
                <h3 className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
                  Common Misunderstanding
                </h3>
                <p>{activeLesson.commonMisunderstanding}</p>
              </section>

              <section className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200 dark:border-slate-800 p-4">
                <h3 className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-1">
                  Practical Application
                </h3>
                <p>{activeLesson.practicalApplication}</p>
              </section>
            </div>

            <section className="rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/50 dark:bg-teal-950/30 p-4">
              <h3 className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-1">
                Key Takeaway
              </h3>
              <p className="font-semibold text-[#102A43] dark:text-white">
                {activeLesson.keyTakeaway}
              </p>
            </section>
          </div>

          {/* 3-Question Quiz */}
          <section className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-[#102A43] dark:text-white">
                3-Question Comprehension Quiz
              </h3>
              {isQuizSubmitted && currentScore !== null && (
                <span className="font-mono-tabular text-sm font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                  Score: {currentScore} / {activeLesson.quiz.length}
                </span>
              )}
            </div>

            {quizError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-900 dark:text-rose-200"
              >
                {quizError}
              </div>
            )}

            <div className="space-y-5">
              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7FAFC] dark:bg-[#0B1929]/60 p-4 space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#102A43] dark:text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-2" role="radiogroup" aria-label={q.question}>
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrect = optIdx === q.correctIndex;
                        let style =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] text-[#243B53] dark:text-slate-200';
                        if (!isQuizSubmitted && isSelected) {
                          style =
                            'border-[#0F766E] bg-teal-50 text-[#102A43] dark:border-[#A7F3D0] dark:bg-teal-950/60 dark:text-white';
                        } else if (isQuizSubmitted && isCorrect) {
                          style =
                            'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
                        } else if (isQuizSubmitted && isSelected && !isCorrect) {
                          style =
                            'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={isQuizSubmitted}
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors ${style}`}
                          >
                            <span>{opt}</span>
                            {isQuizSubmitted && isCorrect && (
                              <CheckCircle2
                                className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                                aria-label="Correct answer"
                              />
                            )}
                            {isQuizSubmitted && isSelected && !isCorrect && (
                              <XCircle
                                className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
                                aria-label="Incorrect selection"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isQuizSubmitted && (
                      <div className="rounded-lg bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 p-3 text-xs text-[#243B53] dark:text-slate-200">
                        <span className="font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                          Explanation:
                        </span>{' '}
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!isQuizSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-semibold transition-colors"
                >
                  Submit Quiz Answers
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRetryQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] text-sm font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry Quiz</span>
                </button>
              )}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};

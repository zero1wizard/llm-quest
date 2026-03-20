import { useMemo, useState } from "react";
import { worlds } from "../data/worlds";
import type { QuestionGenerationMode, QuizAttempt, QuizQuestion, WorldId } from "../types";

interface QuizPanelProps {
  questions: QuizQuestion[];
  reviewQueue: QuizQuestion[];
  questionGenerationMode: QuestionGenerationMode;
  generationStatus: {
    pending: boolean;
    providerId?: string;
    fallbackReason?: string;
    error?: string;
  };
  onSubmit: (attempts: QuizAttempt[]) => void;
  onGenerate: (worldId: WorldId) => Promise<void> | void;
  onGenerationModeChange: (mode: QuestionGenerationMode) => void;
}

type QuizMode = "quick" | "review" | "generated";

const getQuickSample = (questions: QuizQuestion[]) =>
  ["intro", "apps", "deep"]
    .flatMap((worldId) =>
      questions
        .filter((question) => question.worldId === worldId && question.source !== "generated")
        .slice(0, 2),
    )
    .slice(0, 6);

export const QuizPanel = ({
  questions,
  reviewQueue,
  questionGenerationMode,
  generationStatus,
  onSubmit,
  onGenerate,
  onGenerationModeChange,
}: QuizPanelProps) => {
  const [mode, setMode] = useState<QuizMode>("quick");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizAttempt[] | null>(null);

  const generatedQuestions = useMemo(
    () => questions.filter((question) => question.source === "generated"),
    [questions],
  );
  const sample = useMemo(() => {
    if (mode === "review") {
      return reviewQueue;
    }
    if (mode === "generated") {
      return generatedQuestions.slice(0, 6);
    }
    return getQuickSample(questions);
  }, [generatedQuestions, mode, questions, reviewQueue]);

  const handleSubmit = () => {
    const attempts = sample.map((question) => {
      const selectedIndex = answers[question.id] ?? -1;
      return {
        questionId: question.id,
        selectedIndex,
        correct: selectedIndex === question.answerIndex,
        mode,
      } satisfies QuizAttempt;
    });
    setResult(attempts);
    onSubmit(attempts);
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">测验模式</p>
          <h2>快刷 / Review Queue / Generated</h2>
        </div>
        <span className="pill">题库共 {questions.length} 题</span>
      </div>

      <div className="mode-switcher">
        <button type="button" className={mode === "quick" ? "" : "secondary"} onClick={() => setMode("quick")}>
          6 题快刷
        </button>
        <button type="button" className={mode === "review" ? "" : "secondary"} onClick={() => setMode("review")}>
          Review Queue
        </button>
        <button type="button" className={mode === "generated" ? "" : "secondary"} onClick={() => setMode("generated")}>
          Generated
        </button>
      </div>

      <div className="generate-toolbar">
        <div className="mode-switcher">
          <button
            type="button"
            className={questionGenerationMode === "offline" ? "" : "secondary"}
            onClick={() => onGenerationModeChange("offline")}
          >
            Offline
          </button>
          <button
            type="button"
            className={questionGenerationMode === "llm" ? "" : "secondary"}
            onClick={() => onGenerationModeChange("llm")}
          >
            LLM
          </button>
        </div>
        <span className="muted">
          {questionGenerationMode === "offline"
            ? "当前使用离线模板生成额外练习。"
            : "当前优先尝试 OpenAI-compatible provider，失败时自动 fallback 到离线模板。"}
        </span>
        {(generationStatus.providerId || generationStatus.fallbackReason || generationStatus.error) && (
          <p className={generationStatus.error ? "feedback-bad" : "muted"}>
            {generationStatus.error
              ? generationStatus.error
              : `最近一次来源：${generationStatus.providerId}${
                  generationStatus.fallbackReason ? `，fallback 原因：${generationStatus.fallbackReason}` : ""
                }`}
          </p>
        )}
        <div className="generate-actions">
          {worlds.map((world) => (
            <button
              key={world.id}
              type="button"
              className="secondary"
              disabled={generationStatus.pending}
              onClick={() => void onGenerate(world.id)}
            >
              {world.title} +5
            </button>
          ))}
        </div>
      </div>

      <div className="quiz-list">
        {sample.length === 0 ? (
          <article className="quiz-card">
            <h3>当前模式还没有题目。</h3>
            <p className="muted">可以先完成快刷测验，或为任一世界生成额外练习题。</p>
          </article>
        ) : (
          sample.map((question, questionIndex) => (
            <article key={question.id} className="quiz-card">
              <div className="quiz-card-header">
                <h3>
                  {questionIndex + 1}. {question.prompt}
                </h3>
                {question.source === "generated" && (
                  <span className="pill generated-pill">
                    {question.generationSource === "openai-compatible" ? "LLM" : "Offline"}
                  </span>
                )}
              </div>
              <div className="quiz-options">
                {question.options.map((option, optionIndex) => {
                  const checked = answers[question.id] === optionIndex;
                  return (
                    <label key={`${question.id}-${option}`} className={checked ? "selected-option" : ""}>
                      <input
                        type="radio"
                        name={question.id}
                        checked={checked}
                        onChange={() =>
                          setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                        }
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
              {result && (
                <p className={result[questionIndex]?.correct ? "feedback-ok" : "feedback-bad"}>
                  {result[questionIndex]?.correct
                    ? "回答正确。"
                    : `正确答案：${question.options[question.answerIndex]}。`}{" "}
                  {question.explanation}
                </p>
              )}
            </article>
          ))
        )}
      </div>
      <div className="cta-row">
        <button type="button" disabled={sample.length === 0} onClick={handleSubmit}>
          提交测验
        </button>
        {result && sample.length > 0 && (
          <span className="muted">
            得分 {result.filter((item) => item.correct).length} / {result.length}
          </span>
        )}
      </div>
    </section>
  );
};

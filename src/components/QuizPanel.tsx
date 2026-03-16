import { useState } from "react";
import type { QuizQuestion, QuizAttempt } from "../types";

interface QuizPanelProps {
  questions: QuizQuestion[];
  onSubmit: (attempts: QuizAttempt[]) => void;
}

export const QuizPanel = ({ questions, onSubmit }: QuizPanelProps) => {
  const sample = ["intro", "apps", "deep"]
    .flatMap((worldId) =>
      questions
        .filter((question) => question.worldId === worldId)
        .slice(0, 2),
    )
    .slice(0, 6);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizAttempt[] | null>(null);

  const handleSubmit = () => {
    const attempts = sample.map((question) => {
      const selectedIndex = answers[question.id] ?? -1;
      return {
        questionId: question.id,
        selectedIndex,
        correct: selectedIndex === question.answerIndex,
      };
    });
    setResult(attempts);
    onSubmit(attempts);
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">测验模式</p>
          <h2>6 题快刷</h2>
        </div>
        <span className="pill">题库共 {questions.length} 题</span>
      </div>
      <div className="quiz-list">
        {sample.map((question, questionIndex) => (
          <article key={question.id} className="quiz-card">
            <h3>
              {questionIndex + 1}. {question.prompt}
            </h3>
            <div className="quiz-options">
              {question.options.map((option, optionIndex) => {
                const checked = answers[question.id] === optionIndex;
                return (
                  <label key={option} className={checked ? "selected-option" : ""}>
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
                {result[questionIndex]?.correct ? "回答正确。" : `正确答案：${question.options[question.answerIndex]}。`}
                {" "}
                {question.explanation}
              </p>
            )}
          </article>
        ))}
      </div>
      <div className="cta-row">
        <button type="button" onClick={handleSubmit}>
          提交测验
        </button>
        {result && (
          <span className="muted">
            得分 {result.filter((item) => item.correct).length} / {result.length}
          </span>
        )}
      </div>
    </section>
  );
};

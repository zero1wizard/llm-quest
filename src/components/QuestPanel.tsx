import { getQuestStatus } from "../engine/progression";
import type { Quest, StoredState } from "../types";

interface QuestPanelProps {
  quest: Quest;
  state: StoredState;
  onStart: (questId: string) => void;
  onComplete: (questId: string) => void;
}

export const QuestPanel = ({ quest, state, onStart, onComplete }: QuestPanelProps) => {
  const status = getQuestStatus(state, quest);

  return (
    <section className="panel quest-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">任务详情</p>
          <h2>{quest.title}</h2>
        </div>
        <span className={`pill pill-${status}`}>{status}</span>
      </div>
      <p className="lead">{quest.summary}</p>
      <div className="info-grid">
        <div>
          <span>目标</span>
          <strong>{quest.objective}</strong>
        </div>
        <div>
          <span>预计时长</span>
          <strong>{quest.estimatedTime}</strong>
        </div>
        <div>
          <span>难度</span>
          <strong>{quest.difficulty}</strong>
        </div>
        <div>
          <span>奖励</span>
          <strong>{quest.rewardXp} XP</strong>
        </div>
      </div>
      <div className="split-list">
        <div>
          <h3>完成标准</h3>
          <ul>
            {quest.completionCriteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>前置任务</h3>
          <ul>
            {quest.prerequisites.length === 0 ? <li>无</li> : quest.prerequisites.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div>
          <h3>资源链接</h3>
          <ul>
            {quest.resourceLinks.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="badge-row">
        {quest.badges.map((badge) => (
          <span className="badge-chip" key={badge}>
            {badge}
          </span>
        ))}
      </div>
      <div className="cta-row">
        <button type="button" disabled={status !== "available"} onClick={() => onStart(quest.id)}>
          开始任务
        </button>
        <button
          type="button"
          className="secondary"
          disabled={status !== "available" && status !== "in-progress"}
          onClick={() => onComplete(quest.id)}
        >
          标记完成
        </button>
      </div>
    </section>
  );
};

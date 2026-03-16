import type { Quest } from "../types";

interface DailyChallengeProps {
  quest?: Quest;
  onJump: (questId: string) => void;
}

export const DailyChallenge = ({ quest, onJump }: DailyChallengeProps) => (
  <section className="panel daily-panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">每日挑战</p>
        <h2>今天刷什么</h2>
      </div>
      <span className="pill">每日刷新</span>
    </div>
    {quest ? (
      <>
        <h3>{quest.title}</h3>
        <p>{quest.objective}</p>
        <div className="cta-row">
          <button type="button" onClick={() => onJump(quest.id)}>
            前往任务
          </button>
          <span className="muted">{quest.rewardXp} XP · {quest.estimatedTime}</span>
        </div>
      </>
    ) : (
      <p>当前没有可用任务，先提升等级或完成前置任务。</p>
    )}
  </section>
);

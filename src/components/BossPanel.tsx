import { quests } from "../data/quests";
import { getQuestStatus } from "../engine/progression";
import type { StoredState } from "../types";

interface BossPanelProps {
  state: StoredState;
  onSelectQuest: (questId: string) => void;
}

export const BossPanel = ({ state, onSelectQuest }: BossPanelProps) => {
  const bosses = quests.filter((quest) => quest.id.startsWith("boss-"));

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Boss 挑战</p>
          <h2>综合副本</h2>
        </div>
      </div>
      <div className="boss-grid">
        {bosses.map((boss) => (
          <article key={boss.id} className="subpanel boss-card">
            <span className={`pill pill-${getQuestStatus(state, boss)}`}>{getQuestStatus(state, boss)}</span>
            <h3>{boss.title}</h3>
            <p>{boss.objective}</p>
            <p className="muted">{boss.rewardXp} XP 奖励</p>
            <button type="button" className="secondary" onClick={() => onSelectQuest(boss.id)}>
              查看挑战
            </button>
          </article>
        ))}
      </div>
    </section>
  );
};

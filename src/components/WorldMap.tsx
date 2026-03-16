import type { CSSProperties } from "react";
import { worlds } from "../data/worlds";
import { getQuestStatus, getWorldMastery, isWorldUnlocked } from "../engine/progression";
import type { Quest, StoredState } from "../types";

interface WorldMapProps {
  quests: Quest[];
  state: StoredState;
  selectedQuestId: string;
  onSelectQuest: (questId: string) => void;
}

export const WorldMap = ({
  quests,
  state,
  selectedQuestId,
  onSelectQuest,
}: WorldMapProps) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">学习地图</p>
        <h2>三大世界</h2>
      </div>
      <p className="shortcuts">快捷键：`1/2/3` 切世界，`Enter` 开始或完成任务</p>
    </div>
    <div className="world-grid">
      {worlds.map((world, index) => {
        const worldQuests = quests.filter((quest) => quest.worldId === world.id);
        const unlocked = isWorldUnlocked(state, world.id);
        return (
          <article
            key={world.id}
            className={`world-card ${unlocked ? "" : "locked-world"}`}
            style={{ "--world-color": world.color } as CSSProperties}
          >
            <div className="world-card-header">
              <div>
                <p className="eyebrow">World {index + 1}</p>
                <h3>{world.title}</h3>
                <p>{world.subtitle}</p>
              </div>
              <span className="pill">{unlocked ? "已解锁" : `Lv.${world.unlockLevel} 解锁`}</span>
            </div>
            <p className="muted">{world.description}</p>
            <div className="mastery-bar">
              <div style={{ width: `${getWorldMastery(state, world.id)}%` }} />
            </div>
            <div className="quest-node-list">
              {worldQuests.map((quest) => {
                const status = getQuestStatus(state, quest);
                return (
                  <button
                    type="button"
                    key={quest.id}
                    className={`quest-node ${status} ${selectedQuestId === quest.id ? "selected" : ""}`}
                    onClick={() => onSelectQuest(quest.id)}
                  >
                    <span>{quest.title}</span>
                    <small>{status}</small>
                  </button>
                );
              })}
            </div>
          </article>
        );
      })}
    </div>
  </section>
);

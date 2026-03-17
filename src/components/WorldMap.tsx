import { useState, type CSSProperties } from "react";
import { worlds } from "../data/worlds";
import { getQuestStatus, getWorldMastery, isWorldUnlocked } from "../engine/progression";
import type { Quest, StoredState } from "../types";

interface WorldMapProps {
  quests: Quest[];
  state: StoredState;
  selectedQuestId: string;
  onSelectQuest: (questId: string) => void;
}

const NODE_GAP = 84;
const NODE_TOP = 22;

export const WorldMap = ({ quests, state, selectedQuestId, onSelectQuest }: WorldMapProps) => {
  const [compactMode, setCompactMode] = useState(false);

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">学习地图</p>
          <h2>三大世界</h2>
        </div>
        <div className="section-actions">
          <button type="button" className="secondary compact-toggle" onClick={() => setCompactMode((value) => !value)}>
            {compactMode ? "标准地图" : "移动紧凑"}
          </button>
          <p className="shortcuts">快捷键：`1/2/3` 切世界，`Enter` 开始或完成任务</p>
        </div>
      </div>
      <div className={`world-grid ${compactMode ? "compact-world-grid" : ""}`}>
        {worlds.map((world, index) => {
          const worldQuests = quests.filter((quest) => quest.worldId === world.id);
          const unlocked = isWorldUnlocked(state, world.id);
          const svgHeight = NODE_TOP + Math.max(worldQuests.length - 1, 0) * NODE_GAP + 52;

          return (
            <article
              key={world.id}
              className={`world-card ${unlocked ? "" : "locked-world"} ${compactMode ? "compact-world-card" : ""}`}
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
              <div className={`quest-graph ${compactMode ? "quest-graph-compact" : ""}`} style={{ minHeight: compactMode ? "auto" : svgHeight }}>
                {!compactMode && (
                  <svg className="quest-paths" viewBox={`0 0 320 ${svgHeight}`} preserveAspectRatio="none" aria-hidden="true">
                    {worldQuests.map((quest, indexInWorld) =>
                      quest.prerequisites
                        .map((prerequisiteId) => worldQuests.findIndex((item) => item.id === prerequisiteId))
                        .filter((prerequisiteIndex) => prerequisiteIndex >= 0)
                        .map((prerequisiteIndex) => {
                          const prerequisiteId = worldQuests[prerequisiteIndex]?.id;
                          const unlockedEdge = prerequisiteId
                            ? state.completedQuestIds.includes(prerequisiteId)
                            : false;
                          const startY = NODE_TOP + prerequisiteIndex * NODE_GAP + 28;
                          const endY = NODE_TOP + indexInWorld * NODE_GAP + 28;
                          const midX = 120 + (indexInWorld % 2) * 26;
                          return (
                            <path
                              key={`${quest.id}-${prerequisiteId}`}
                              d={`M 88 ${startY} C ${midX} ${startY}, ${midX} ${endY}, 232 ${endY}`}
                              className={unlockedEdge ? "path-line unlocked" : "path-line locked"}
                            />
                          );
                        }),
                    )}
                  </svg>
                )}
                <div className="quest-node-list">
                  {worldQuests.map((quest, questIndex) => {
                    const status = getQuestStatus(state, quest);
                    const dependenciesMet = quest.prerequisites.every((item) =>
                      state.completedQuestIds.includes(item),
                    );
                    return (
                      <button
                        type="button"
                        key={quest.id}
                        className={`quest-node ${status} ${selectedQuestId === quest.id ? "selected" : ""} ${dependenciesMet ? "" : "has-locked-deps"}`}
                        onClick={() => onSelectQuest(quest.id)}
                        style={!compactMode ? ({ "--node-index": questIndex } as CSSProperties) : undefined}
                      >
                        <span>{quest.title}</span>
                        <small>{dependenciesMet ? status : "依赖未满足"}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

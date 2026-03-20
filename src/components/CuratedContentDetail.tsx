import {
  getCuratedContentQuests,
  getCuratedContentWhyItMatters,
  getCuratedContentWorlds,
  getRecommendedNextQuestForContent,
} from "../engine/curatedContent";
import type { CuratedContentItem, StoredState } from "../types";

interface CuratedContentDetailProps {
  item: CuratedContentItem;
  state: StoredState;
  onJumpToQuest: (questId: string) => void;
}

const sourceTypeLabel: Record<CuratedContentItem["sourceType"], string> = {
  "x-thread": "X 线程",
  article: "文章",
  post: "帖子",
  manual: "手工整理",
};

export const CuratedContentDetail = ({
  item,
  state,
  onJumpToQuest,
}: CuratedContentDetailProps) => {
  const recommendedQuest = getRecommendedNextQuestForContent(state, item);
  const relatedQuests = getCuratedContentQuests(item);
  const relatedWorlds = getCuratedContentWorlds(item);

  return (
    <section className="panel content-detail-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Study View</p>
          <h2>{item.title}</h2>
        </div>
        <span className="pill">{sourceTypeLabel[item.sourceType]}</span>
      </div>

      <div className="content-meta-grid">
        <div>
          <span>作者</span>
          <strong>{item.author}</strong>
        </div>
        <div>
          <span>难度</span>
          <strong>{item.difficulty}</strong>
        </div>
        <div>
          <span>关联世界</span>
          <strong>{relatedWorlds.map((world) => world.title).join(" / ") || "未映射"}</strong>
        </div>
        <div>
          <span>来源</span>
          <strong>
            <a href={item.sourceUrl} target="_blank" rel="noreferrer">
              打开原始链接
            </a>
          </strong>
        </div>
      </div>

      <div className="reading-layout">
        <article className="study-reader">
          <h3>摘要</h3>
          <p className="lead">{item.summary}</p>
          <h3>详细笔记</h3>
          {item.detailedNotes.split("\n").map((paragraph, index) => (
            <p key={`${item.id}-note-${index}`}>{paragraph}</p>
          ))}
        </article>

        <aside className="study-sidebar">
          <div className="subpanel">
            <h3>Why It Matters</h3>
            <p>{getCuratedContentWhyItMatters(item)}</p>
          </div>
          <div className="subpanel">
            <h3>Recommended Next Quest</h3>
            <p>{recommendedQuest?.title ?? "当前没有明确推荐任务"}</p>
            <p className="muted">
              {recommendedQuest
                ? "阅读后直接跳转到相关任务，把内容转成可执行学习动作。"
                : "先完成阅读与整理，再回到世界地图选择下一步。"}
            </p>
            {recommendedQuest && (
              <button type="button" onClick={() => onJumpToQuest(recommendedQuest.id)}>
                跳转到任务
              </button>
            )}
          </div>
          <div className="subpanel">
            <h3>Topics</h3>
            <div className="content-chip-row">
              {item.topics.map((topic) => (
                <span className="badge-chip" key={topic}>
                  {topic}
                </span>
              ))}
            </div>
          </div>
          <div className="subpanel">
            <h3>Related Quests</h3>
            <ul>
              {relatedQuests.length === 0 ? (
                <li>尚未关联任务</li>
              ) : (
                relatedQuests.map((quest) => <li key={quest.id}>{quest.title}</li>)
              )}
            </ul>
          </div>
          <div className="subpanel">
            <h3>Tags</h3>
            <div className="content-chip-row">
              {item.tags.map((tag) => (
                <span className="badge-chip" key={tag}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};

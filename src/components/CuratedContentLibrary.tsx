import { getCuratedContentWhyItMatters, getRecommendedNextQuestForContent } from "../engine/curatedContent";
import { worlds } from "../data/worlds";
import type { CuratedContentItem, StoredState } from "../types";

interface CuratedContentLibraryProps {
  items: CuratedContentItem[];
  state: StoredState;
  selectedContentId: string;
  onSelectContent: (contentId: string) => void;
}

const sourceTypeLabel: Record<CuratedContentItem["sourceType"], string> = {
  "x-thread": "X 线程",
  article: "文章",
  post: "帖子",
  manual: "手工整理",
};

export const CuratedContentLibrary = ({
  items,
  state,
  selectedContentId,
  onSelectContent,
}: CuratedContentLibraryProps) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">Curated Content Library</p>
        <h2>精选内容库</h2>
      </div>
      <span className="pill">{items.length} 条</span>
    </div>
    <div className="content-library-list">
      {items.map((item) => {
        const recommendedQuest = getRecommendedNextQuestForContent(state, item);
        return (
          <button
            type="button"
            key={item.id}
            className={`content-library-card ${item.id === selectedContentId ? "is-selected" : ""}`}
            onClick={() => onSelectContent(item.id)}
          >
            <div className="content-library-card-top">
              <span className="pill">{sourceTypeLabel[item.sourceType]}</span>
              <span className="muted">{item.difficulty}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <div className="content-chip-row">
              {item.worldMapping.map((worldId) => (
                <span key={worldId} className="badge-chip">
                  {worlds.find((world) => world.id === worldId)?.title ?? worldId}
                </span>
              ))}
            </div>
            <p className="muted">{getCuratedContentWhyItMatters(item)}</p>
            <small className="muted">
              推荐下一任务：{recommendedQuest?.title ?? "继续阅读后自行选择主线"}
            </small>
          </button>
        );
      })}
    </div>
  </section>
);

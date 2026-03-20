import { worlds } from "../data/worlds";
import type { ActivityEntry, QuizRecommendation } from "../types";

interface DashboardProps {
  completionRate: number;
  mastery: Record<string, number>;
  weakAreaHints: string[];
  recommendedTitles: string[];
  nextQuizRecommendation: QuizRecommendation;
  activity: ActivityEntry[];
  dueQuestionCount: number;
}

export const Dashboard = ({
  completionRate,
  mastery,
  weakAreaHints,
  recommendedTitles,
  nextQuizRecommendation,
  activity,
  dueQuestionCount,
}: DashboardProps) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">仪表盘</p>
        <h2>进度总览</h2>
      </div>
      <span className="pill">{completionRate}% 完成</span>
    </div>
    <div className="dashboard-grid">
      <div className="subpanel">
        <h3>章节掌握度</h3>
        {worlds.map((world) => (
          <div key={world.id} className="mastery-row">
            <span>{world.title}</span>
            <div className="mastery-bar">
              <div style={{ width: `${mastery[world.id]}%` }} />
            </div>
            <strong>{mastery[world.id]}%</strong>
          </div>
        ))}
      </div>
      <div className="subpanel">
        <h3>薄弱项提示</h3>
        <ul>
          {weakAreaHints.length === 0 ? (
            <li>当前没有明显薄弱项，继续推进主线。</li>
          ) : (
            weakAreaHints.map((hint) => <li key={hint}>{hint}</li>)
          )}
        </ul>
        <h3>推荐下一步任务</h3>
        <ul>
          {recommendedTitles.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>
      </div>
      <div className="subpanel">
        <h3>推荐下一组测验</h3>
        <p>{nextQuizRecommendation.label}</p>
        <p className="muted">{nextQuizRecommendation.reason}</p>
        <h3>SRS 状态</h3>
        <p className="muted">当前有 {dueQuestionCount} 题进入复习队列，推荐先清空到期题再推主线。</p>
      </div>
      <div className="subpanel">
        <h3>最近活动</h3>
        <ul className="activity-list">
          {activity.length === 0 ? (
            <li>还没有活动记录。</li>
          ) : (
            activity.map((item) => (
              <li key={item.id}>
                <span>{item.title}</span>
                <small>
                  {item.deltaXp > 0 ? `+${item.deltaXp} XP` : "无 XP"} ·{" "}
                  {new Date(item.timestamp).toLocaleString("zh-CN")}
                </small>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  </section>
);

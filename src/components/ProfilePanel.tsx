import type { LearnerProfile } from "../types";

const trendLabel = {
  up: "↑",
  down: "↓",
  stable: "→",
} as const;

interface ProfilePanelProps {
  profile: LearnerProfile;
}

export const ProfilePanel = ({ profile }: ProfilePanelProps) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">学习画像</p>
        <h2>个性化掌握度</h2>
      </div>
      <span className="pill">Top {profile.strengths.length || 0} / Weak {profile.weaknesses.length || 0}</span>
    </div>
    <div className="profile-grid">
      <div className="subpanel">
        <h3>优势项</h3>
        <ul className="metric-list">
          {profile.strengths.length === 0 ? (
            <li>先完成一轮测验，画像会根据答题结果更新。</li>
          ) : (
            profile.strengths.map((metric) => (
              <li key={metric.id}>
                <span>{metric.label}</span>
                <strong>{metric.score}</strong>
                <small>
                  {trendLabel[metric.trend]} {metric.accuracy}% 正确率 · {metric.attempts} 次练习
                </small>
              </li>
            ))
          )}
        </ul>
      </div>
      <div className="subpanel">
        <h3>待补强</h3>
        <ul className="metric-list">
          {profile.weaknesses.length === 0 ? (
            <li>暂时没有识别出明显短板。</li>
          ) : (
            profile.weaknesses.map((metric) => (
              <li key={metric.id}>
                <span>{metric.label}</span>
                <strong>{metric.score}</strong>
                <small>
                  {trendLabel[metric.trend]} {metric.accuracy}% 正确率 · {metric.attempts} 次练习
                </small>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  </section>
);

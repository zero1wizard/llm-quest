import type { StoredState } from "../types";

interface HeaderProps {
  level: number;
  state: StoredState;
  badgeCount: number;
  dueQuestionCount: number;
}

export const Header = ({ level, state, badgeCount, dueQuestionCount }: HeaderProps) => (
  <header className="hero-panel">
    <div>
      <p className="eyebrow">LLM Quest</p>
      <h1>大模型学习打怪升级</h1>
      <p className="hero-copy">
        把学习路线拆成可推进的世界地图、任务节点、精选学习内容和综合 Boss。当前版本加入外部帖子/文章整理导入、学习画像与每周挑战板。
      </p>
    </div>
    <div className="hero-stats">
      <div className="stat-card">
        <span>等级</span>
        <strong>Lv.{level}</strong>
      </div>
      <div className="stat-card">
        <span>XP</span>
        <strong>{state.xp}</strong>
      </div>
      <div className="stat-card">
        <span>连击</span>
        <strong>{state.streak} 天</strong>
      </div>
      <div className="stat-card">
        <span>徽章</span>
        <strong>{badgeCount}</strong>
      </div>
      <div className="stat-card">
        <span>待复习</span>
        <strong>{dueQuestionCount} 题</strong>
      </div>
    </div>
  </header>
);

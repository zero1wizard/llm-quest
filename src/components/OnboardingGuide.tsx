interface OnboardingGuideProps {
  step: number;
  onNext: () => void;
  onDismiss: () => void;
}

const steps = [
  {
    title: "欢迎进入 LLM Quest",
    body: "先看世界地图。节点间的发光路径表示主线推进方向，灰色链路代表前置条件还没满足。",
  },
  {
    title: "主线 + 复习并行",
    body: "右侧测验区现在支持快刷、Review Queue 和生成练习。到期题会优先回到你的练习列表。",
  },
  {
    title: "离线生成练习",
    body: "每个世界都可以额外生成 5 题模板题，用来围绕当前主题做强化训练，并会明确标记为 Generated。",
  },
  {
    title: "带走你的进度",
    body: "进度支持导出和导入 JSON，适合备份、迁移设备，或在未来接入云同步前做手动同步。",
  },
];

export const OnboardingGuide = ({ step, onNext, onDismiss }: OnboardingGuideProps) => {
  const current = steps[Math.min(step, steps.length - 1)];

  return (
    <div className="onboarding-overlay" role="dialog" aria-modal="true">
      <div className="onboarding-card">
        <p className="eyebrow">首次引导</p>
        <h2>{current.title}</h2>
        <p>{current.body}</p>
        <div className="onboarding-progress">
          {steps.map((item, index) => (
            <span key={item.title} className={index <= step ? "active" : ""} />
          ))}
        </div>
        <div className="cta-row">
          <button type="button" className="secondary" onClick={onDismiss}>
            跳过
          </button>
          <button type="button" onClick={onNext}>
            {step >= steps.length - 1 ? "开始冒险" : "下一步"}
          </button>
        </div>
      </div>
    </div>
  );
};

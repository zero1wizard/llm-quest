import type { WeeklyChallenge, WeeklyChallengeProgress } from "../types";

interface WeeklyChallengeBoardProps {
  challenge: WeeklyChallenge | null;
  progress: WeeklyChallengeProgress;
}

const GoalRow = ({
  label,
  value,
  target,
  pct,
}: {
  label: string;
  value: string;
  target: string;
  pct: number;
}) => (
  <div className="goal-row">
    <div className="goal-copy">
      <strong>{label}</strong>
      <small>
        {value} / {target}
      </small>
    </div>
    <div className="mastery-bar">
      <div style={{ width: `${pct}%` }} />
    </div>
    <span>{pct}%</span>
  </div>
);

export const WeeklyChallengeBoard = ({ challenge, progress }: WeeklyChallengeBoardProps) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">每周挑战</p>
        <h2>本周目标板</h2>
      </div>
      {challenge && (
        <span className={`pill ${challenge.rewardClaimed ? "pill-completed" : ""}`}>
          {challenge.rewardClaimed ? "奖励已领取" : `奖励 ${challenge.rewardXp} XP`}
        </span>
      )}
    </div>
    {!challenge ? (
      <p className="muted">本周挑战正在初始化。</p>
    ) : (
      <div className="subpanel weekly-board">
        <p className="muted">挑战周起始：{challenge.weekKey}</p>
        <GoalRow
          label="XP 目标"
          value={`${progress.xp} XP`}
          target={`${challenge.xpTarget} XP`}
          pct={progress.xpPct}
        />
        <GoalRow
          label="完成任务"
          value={`${progress.quests} 个`}
          target={`${challenge.questTarget} 个`}
          pct={progress.questPct}
        />
        <GoalRow
          label="最佳测验分"
          value={`${progress.bestQuizScore}%`}
          target={`${challenge.quizScoreTarget}%`}
          pct={progress.quizPct}
        />
        <p className={progress.complete ? "feedback-ok" : "muted"}>
          {progress.complete
            ? challenge.rewardClaimed
              ? "本周挑战已完成，奖励已计入 XP。"
              : "本周挑战已完成，奖励将在下次进度更新时计入。"
            : "完成全部三个目标即可解锁本周奖励。"}
        </p>
      </div>
    )}
  </section>
);

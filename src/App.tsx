import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { WorldMap } from "./components/WorldMap";
import { QuestPanel } from "./components/QuestPanel";
import { Dashboard } from "./components/Dashboard";
import { DailyChallenge } from "./components/DailyChallenge";
import { QuizPanel } from "./components/QuizPanel";
import { BossPanel } from "./components/BossPanel";
import { OnboardingGuide } from "./components/OnboardingGuide";
import { ProfilePanel } from "./components/ProfilePanel";
import { ProgressTransfer } from "./components/ProgressTransfer";
import { WeeklyChallengeBoard } from "./components/WeeklyChallengeBoard";
import { CuratedContentLibrary } from "./components/CuratedContentLibrary";
import { CuratedContentDetail } from "./components/CuratedContentDetail";
import { CuratedContentImportPanel } from "./components/CuratedContentImportPanel";
import { getQuestById, getQuestStatus } from "./engine/progression";
import { useGameState } from "./hooks/useGameState";

export const App = () => {
  const {
    state,
    quests,
    curatedContents,
    questions,
    derived,
    generationStatus,
    beginQuest,
    finishQuest,
    submitQuiz,
    createPracticeSet,
    setQuestionGenerationMode,
    nextOnboardingStep,
    closeOnboarding,
    importCuratedContent,
    exportProgress,
    importProgress,
  } = useGameState();
  const [selectedQuestId, setSelectedQuestId] = useState(quests[0]?.id ?? "");
  const [selectedContentId, setSelectedContentId] = useState(curatedContents[0]?.id ?? "");

  useEffect(() => {
    if (!selectedContentId && curatedContents[0]?.id) {
      setSelectedContentId(curatedContents[0].id);
      return;
    }

    if (selectedContentId && !curatedContents.some((item) => item.id === selectedContentId)) {
      setSelectedContentId(curatedContents[0]?.id ?? "");
    }
  }, [curatedContents, selectedContentId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const selectWorldFirstQuest = (worldId: "intro" | "apps" | "deep") => {
        const questId = quests.find((quest) => quest.worldId === worldId)?.id;
        if (questId) {
          setSelectedQuestId(questId);
        }
      };

      if (event.key === "1") {
        selectWorldFirstQuest("intro");
      }
      if (event.key === "2") {
        selectWorldFirstQuest("apps");
      }
      if (event.key === "3") {
        selectWorldFirstQuest("deep");
      }
      if (event.key === "Enter" && selectedQuestId) {
        const quest = getQuestById(selectedQuestId);
        if (!quest) {
          return;
        }
        const status = getQuestStatus(state, quest);
        if (status === "available") {
          beginQuest(selectedQuestId);
        } else if (status === "in-progress") {
          finishQuest(selectedQuestId);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [beginQuest, finishQuest, quests, selectedQuestId, state]);

  const selectedQuest = getQuestById(selectedQuestId) ?? quests[0];
  const selectedContent = curatedContents.find((item) => item.id === selectedContentId) ?? curatedContents[0];
  const recommendedTitles = derived.recommendedQuestIds
    .map((questId) => getQuestById(questId)?.title)
    .filter(Boolean) as string[];

  return (
    <div className="app-shell">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <main className="app-layout">
        <Header
          level={derived.level}
          state={state}
          badgeCount={derived.badgeCount}
          dueQuestionCount={derived.dueQuestionCount}
        />
        <div className="two-col">
          <div className="stack">
            <DailyChallenge quest={derived.dailyChallenge} onJump={setSelectedQuestId} />
            <WeeklyChallengeBoard
              challenge={derived.weeklyChallenge.challenge}
              progress={derived.weeklyChallenge.progress}
            />
            <CuratedContentLibrary
              items={curatedContents}
              state={state}
              selectedContentId={selectedContent?.id ?? ""}
              onSelectContent={setSelectedContentId}
            />
            <CuratedContentImportPanel
              onImport={(draft) => {
                const result = importCuratedContent(draft);
                if (result.item) {
                  setSelectedContentId(result.item.id);
                }
                return { errors: result.errors };
              }}
            />
            <WorldMap
              quests={quests}
              state={state}
              selectedQuestId={selectedQuestId}
              onSelectQuest={setSelectedQuestId}
            />
            <BossPanel state={state} onSelectQuest={setSelectedQuestId} />
          </div>
          <div className="stack">
            {selectedContent && (
              <CuratedContentDetail
                item={selectedContent}
                state={state}
                onJumpToQuest={setSelectedQuestId}
              />
            )}
            {selectedQuest && (
              <QuestPanel
                quest={selectedQuest}
                state={state}
                onStart={beginQuest}
                onComplete={finishQuest}
              />
            )}
            <Dashboard
              completionRate={derived.completionRate}
              mastery={{
                intro: derived.introMastery,
                apps: derived.appsMastery,
                deep: derived.deepMastery,
              }}
              weakAreaHints={derived.weakAreaHints}
              recommendedTitles={recommendedTitles}
              nextQuizRecommendation={derived.nextQuizRecommendation}
              activity={state.activity}
              dueQuestionCount={derived.dueQuestionCount}
            />
            <ProfilePanel profile={derived.learnerProfile} />
            <QuizPanel
              questions={questions}
              reviewQueue={derived.reviewQueue}
              questionGenerationMode={state.questionGenerationMode}
              generationStatus={generationStatus}
              onSubmit={submitQuiz}
              onGenerate={createPracticeSet}
              onGenerationModeChange={setQuestionGenerationMode}
            />
            <ProgressTransfer onExport={exportProgress} onImport={importProgress} />
          </div>
        </div>
      </main>
      {!state.onboarding.completed && (
        <OnboardingGuide
          step={state.onboarding.currentStep}
          onNext={nextOnboardingStep}
          onDismiss={closeOnboarding}
        />
      )}
    </div>
  );
};

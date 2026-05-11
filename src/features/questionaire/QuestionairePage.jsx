
import { useEffect } from "react";
import { StepProgress } from "@/components/questionaire/StepProgess";
import { QuestionStep } from "@/components/questionaire/QuestionStep";
import { useQuestionnaire } from "@/hooks/useQuestionaire";
import { QUESTIONS } from "@/config/questions.config";

export function QuestionnairePage() {
  const {
    currentStep,
    currentQuestion,
    currentAnswer,
    progress,
    isClassifying,
    selectAnswer,
    goNext,
    goBack,
  } = useQuestionnaire();

  useEffect(() => {
    if (typeof window !== "undefined" && window.dataLayer) {
      const p = new URLSearchParams(window.location.search);
      window.dataLayer.push({
        event:    "funnel_start",
        source:   p.get("utm_source")   ?? "(direct)",
        campaign: p.get("utm_campaign") ?? "",
        medium:   p.get("utm_medium")   ?? "",
      });
    }
  }, []);

  if (isClassifying) {
    return (
      <div className="min-h-screen bg-night flex items-center justify-center px-5">
        <div className="text-center max-w-[400px]">
          <div className="flex justify-center mb-8">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full bg-cadet animate-pulse"
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          </div>
          <h2 className="font-monument text-frosted text-[1.35rem] sm:text-[1.65rem] leading-[1.3] mb-4">
            We're preparing your results…
          </h2>
          <p className="font-sans text-cadet/80 text-[14px] leading-relaxed">
            Reviewing your answers and tailoring your recommendations.
          </p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-night">
      <div className="mx-auto px-5 pt-10 pb-16" style={{ maxWidth: 600 }}>

        <StepProgress
          currentStep={currentStep}
          totalSteps={QUESTIONS.length}
          progress={progress}
        />

        {/* key forces remount on each step → animation replays cleanly */}
        <QuestionStep
          key={currentStep}
          question={currentQuestion}
          selectedAnswer={currentAnswer}
          onSelect={selectAnswer}
          onNext={goNext}
          onBack={goBack}
        />

      </div>
    </div>
  );
}

export default QuestionnairePage;

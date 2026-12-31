import MonthlyReview from "@/features/review/MonthlyReview";
import SunnahAnalysis from "@/features/review/SunnahAnalysis";

export default function Page() {
  return (
    <div className="space-y-6">
      <MonthlyReview />
      <SunnahAnalysis />
    </div>
  );
}
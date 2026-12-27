import AppearanceSettings from "@/features/settings/AppearanceSettings";
import DateSettings from "@/features/settings/DateSettings";

export default function Page() {
  return (
    <div className="space-y-4">
      <AppearanceSettings />
      <DateSettings />
    </div>
  );
}
import AppearanceSettings from "@/features/settings/AppearanceSettings";
import BackupSettings from "@/features/settings/BackupSettings";
import CsvExport from "@/features/settings/CsvExport";
import DateSettings from "@/features/settings/DateSettings";
import FontSettings from "@/features/settings/FontSettings";
import LayoutSettings from "@/features/settings/LayoutSettings";
import ModeSettings from "@/features/settings/ModeSettings";
import QadaSettings from "@/features/settings/QadaSettings";
import ThemeEditor from "@/features/settings/ThemeEditor";
import EngagementSettings from "@/features/settings/EngagementSettings";

export default function Page() {
  return (
    <div className="space-y-4">
      <AppearanceSettings />
      <ThemeEditor />
      <FontSettings />
      <LayoutSettings />
      <EngagementSettings />
      <DateSettings />
      <ModeSettings />
      <QadaSettings />
      <BackupSettings />
      <CsvExport />
    </div>
  );
}
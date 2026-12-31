import AppearanceSettings from "@/features/settings/AppearanceSettings";
import BackupSettings from "@/features/settings/BackupSettings";
import CsvExport from "@/features/settings/CsvExport";
import DateSettings from "@/features/settings/DateSettings";
import LayoutSettings from "@/features/settings/LayoutSettings";
import ModeSettings from "@/features/settings/ModeSettings";
import QadaSettings from "@/features/settings/QadaSettings";
import ThemeEditor from "@/features/settings/ThemeEditor";

export default function Page() {
  return (
    <div className="space-y-4">
      <AppearanceSettings />
      <ThemeEditor />
      <LayoutSettings />
      <DateSettings />
      <ModeSettings />
      <QadaSettings />
      <BackupSettings />
      <CsvExport />
    </div>
  );
}
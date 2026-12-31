import AppearanceSettings from "@/features/settings/AppearanceSettings";
import BackupSettings from "@/features/settings/BackupSettings";
import CsvExport from "@/features/settings/CsvExport";
import DateSettings from "@/features/settings/DateSettings";
import ModeSettings from "@/features/settings/ModeSettings";
import QadaSettings from "@/features/settings/QadaSettings";

export default function Page() {
  return (
    <div className="space-y-4">
      <AppearanceSettings />
      <DateSettings />
      <ModeSettings />
      <QadaSettings />
      <BackupSettings />
      <CsvExport />
    </div>
  );
}
import BodyPage from "@/features/body/BodyPage";
import LockGate from "@/features/body/LockGate";

export default function Page() {
  return (
    <LockGate>
      <BodyPage />
    </LockGate>
  );
}
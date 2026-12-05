import { AppChrome } from "@/components/AppChrome";
import { DusklineProvider } from "@/components/DusklineProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DusklineProvider>
      <AppChrome>{children}</AppChrome>
    </DusklineProvider>
  );
}

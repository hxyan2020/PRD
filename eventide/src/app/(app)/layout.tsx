import { AppChrome } from "@/components/AppChrome";
import { EventideProvider } from "@/components/EventideProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <EventideProvider>
      <AppChrome>{children}</AppChrome>
    </EventideProvider>
  );
}

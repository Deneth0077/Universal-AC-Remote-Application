import { AppShell } from "@/components/app-shell";
import { MobileRemoteHome } from "@/components/mobile-remote-home";

export default function HomePage() {
  return (
    <AppShell title="AC Remote">
      <MobileRemoteHome />
    </AppShell>
  );
}

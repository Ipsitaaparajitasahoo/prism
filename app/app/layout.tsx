import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/layout/command-palette";
import { HelpDialog } from "@/components/layout/help-dialog";
import { DatasetHydrator } from "@/components/dataset-hydrator";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
      <CommandPalette />
      <HelpDialog />
      <DatasetHydrator />
    </div>
  );
}

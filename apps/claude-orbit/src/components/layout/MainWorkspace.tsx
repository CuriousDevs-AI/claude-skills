import { useAppStore } from '../../stores/app-store';
import { ChatPage } from '../../pages/ChatPage';
import { AgentsPage } from '../../pages/AgentsPage';
import { ToolsPage } from '../../pages/ToolsPage';
import { FilesPage } from '../../pages/FilesPage';
import { GitPage } from '../../pages/GitPage';
import { ActivityPage } from '../../pages/ActivityPage';
import { SessionsPage } from '../../pages/SessionsPage';

const PAGE_MAP = {
  chat: ChatPage,
  agents: AgentsPage,
  tools: ToolsPage,
  files: FilesPage,
  git: GitPage,
  activity: ActivityPage,
  sessions: SessionsPage,
} as const;

export function MainWorkspace() {
  const { currentPage } = useAppStore();
  const PageComponent = PAGE_MAP[currentPage];

  return (
    <main className="flex-1 overflow-hidden flex flex-col" style={{ background: 'var(--co-bg)' }}>
      <PageComponent />
    </main>
  );
}

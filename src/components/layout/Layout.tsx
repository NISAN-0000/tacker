import { useAppStore } from '../../store/useAppStore';
import { Modal } from '../shared/Modal';
import { PomodoroTimer } from '../shared/PomodoroTimer';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function Layout({ children }: { children: React.ReactNode }) {
  const xpToasts = useAppStore((state) => state.xpToasts);
  const unlockModal = useAppStore((state) => state.unlockModal);
  const closeUnlock = useAppStore((state) => state.closeUnlock);

  return (
    <div className="relative z-10 flex h-full flex-col">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top_right,rgba(122,162,247,0.045),transparent_34%),var(--bg-primary)] p-6">{children}</main>
      </div>
      {xpToasts.map((toast) => (
        <div key={toast.id} className="xp-float">
          +{toast.xp} XP
        </div>
      ))}
      {unlockModal && (
        <Modal title={unlockModal.title} onClose={closeUnlock}>
          <p>{unlockModal.body}</p>
        </Modal>
      )}
      <PomodoroTimer />
    </div>
  );
}

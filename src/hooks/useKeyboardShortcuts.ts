import { useEffect } from 'react';
import { useAppStore, type PageId } from '../store/useAppStore';

const pageShortcuts: Record<string, PageId> = {
  '1': 'dashboard',
  '2': 'roadmap',
  '3': 'daily',
  '4': 'typing',
  '5': 'cheatsheet',
  '6': 'progress',
  j: 'journal',
  n: 'notepad',
  ',': 'settings'
};

export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;

      if (event.code === 'Space') {
        event.preventDefault();
        window.dispatchEvent(new Event('pomodoro:toggle'));
        return;
      }

      const page = pageShortcuts[event.key];
      if (!page) return;
      event.preventDefault();
      useAppStore.getState().setPage(page);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

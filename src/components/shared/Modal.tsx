import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  actions?: React.ReactNode;
}

export function Modal({ title, children, onClose, actions }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
      <div className="glass-card stage-shimmer w-full max-w-lg p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl text-cyber-cyan">{title}</h2>
          <button className="no-drag rounded border border-white/10 p-2 text-cyber-muted hover:text-cyber-text" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>
        <div className="text-sm leading-6 text-cyber-text">{children}</div>
        {actions && <div className="mt-5 flex justify-end gap-3">{actions}</div>}
      </div>
    </div>
  );
}

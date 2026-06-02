import { useEffect, useState } from 'react';
import { Download, RotateCcw, Save } from 'lucide-react';
import { Modal } from '../components/shared/Modal';
import { useRoadmapStore } from '../store/useRoadmapStore';

export function Settings() {
  const profile = useRoadmapStore((state) => state.profile);
  const updateProfileName = useRoadmapStore((state) => state.updateProfileName);
  const resetProgress = useRoadmapStore((state) => state.resetProgress);
  const [name, setName] = useState(profile?.name ?? 'Hacker');
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [reminder, setReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [accent, setAccent] = useState('cyan');
  const [journalPin, setJournalPin] = useState('');
  const [journalHasPin, setJournalHasPin] = useState(false);
  const [requireJournalPin, setRequireJournalPin] = useState(false);

  useEffect(() => {
    window.electronAPI.journal.getSettings().then((settings) => {
      setJournalHasPin(settings.hasPin);
      setRequireJournalPin(settings.requirePin);
    });
  }, []);

  async function hashPin(pin: string) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin));
    return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  async function exportJson() {
    const data = await window.electronAPI.exportData();
    const encoded = encodeURIComponent(JSON.stringify(data, null, 2));
    const anchor = document.createElement('a');
    anchor.href = `data:application/json;charset=utf-8,${encoded}`;
    anchor.download = 'cloud-security-progress.json';
    anchor.click();
  }

  function toggleReminder(enabled: boolean) {
    setReminder(enabled);
    if (enabled) window.electronAPI.notify('Daily reminder armed', `Reminder set for ${reminderTime} while the app is open.`);
  }

  async function confirmReset() {
    await resetProgress();
    setResetStep(0);
  }

  async function saveJournalPin() {
    if (!/^\d{4}$/.test(journalPin)) return;
    await window.electronAPI.journal.setPin(await hashPin(journalPin));
    setJournalPin('');
    setJournalHasPin(true);
  }

  async function toggleJournalRequirePin(enabled: boolean) {
    const settings = await window.electronAPI.journal.setRequirePin(enabled);
    setRequireJournalPin(settings.requirePin);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl">Settings</h1>
        <p className="mt-1 text-sm text-cyber-muted">Profile, appearance, notifications, and local data controls.</p>
      </div>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">Profile</h2>
        <div className="flex max-w-xl gap-3">
          <input value={name} onChange={(event) => setName(event.target.value)} className="flex-1 rounded border border-[var(--border-subtle)] bg-cyber-secondary px-3 py-2 outline-none focus:border-cyber-cyan/50" />
          <button className="flex items-center gap-2 rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={() => updateProfileName(name)}>
            <Save size={16} /> Save
          </button>
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">Appearance</h2>
        <div className="mb-4 text-sm text-cyber-muted">Dark mode is the active security console theme.</div>
        <div className="flex gap-2">
          {['cyan', 'purple', 'amber'].map((item) => (
            <button
              key={item}
              className={`rounded border px-3 py-2 uppercase ${accent === item ? 'border-cyber-cyan text-cyber-cyan' : 'border-white/10 text-cyber-muted'}`}
              onClick={() => setAccent(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">Notifications</h2>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={reminder} onChange={(event) => toggleReminder(event.target.checked)} className="h-4 w-4 accent-cyber-cyan" />
            Daily reminder
          </label>
          <input type="time" value={reminderTime} onChange={(event) => setReminderTime(event.target.value)} className="rounded border border-[var(--border-subtle)] bg-cyber-secondary px-3 py-2" />
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">Operator's Log</h2>
        <div className="mb-4 text-sm text-cyber-muted">Set a 4-digit PIN for locked journal entries. Only the hash is stored locally.</div>
        <div className="flex max-w-xl flex-wrap gap-3">
          <input
            value={journalPin}
            maxLength={4}
            inputMode="numeric"
            onChange={(event) => setJournalPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder={journalHasPin ? 'Change PIN' : 'Set PIN'}
            className="rounded border border-[var(--border-subtle)] bg-cyber-secondary px-3 py-2 outline-none focus:border-cyber-cyan/50"
          />
          <button className="flex items-center gap-2 rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10 disabled:opacity-40" disabled={journalPin.length !== 4} onClick={saveJournalPin}>
            <Save size={16} /> {journalHasPin ? 'Change PIN' : 'Set PIN'}
          </button>
        </div>
        <label className="mt-4 flex items-center gap-2">
          <input type="checkbox" checked={requireJournalPin} onChange={(event) => toggleJournalRequirePin(event.target.checked)} className="h-4 w-4 accent-cyber-cyan" />
          Require PIN to open any locked entry
        </label>
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">Data</h2>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={exportJson}>
            <Download size={16} /> Export progress as JSON
          </button>
          <button className="flex items-center gap-2 rounded border border-cyber-red/40 px-4 py-2 text-cyber-red hover:bg-cyber-red/10" onClick={() => setResetStep(1)}>
            <RotateCcw size={16} /> Reset all progress
          </button>
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-2 font-display text-lg">About</h2>
        <div className="text-sm text-cyber-muted">Cloud Security Tracker v1.0.0 · GitHub placeholder</div>
      </section>

      {resetStep > 0 && (
        <Modal
          title={resetStep === 1 ? 'Reset Progress?' : 'Final Confirmation'}
          onClose={() => setResetStep(0)}
          actions={
            <>
              <button className="rounded border border-white/10 px-4 py-2 text-cyber-muted" onClick={() => setResetStep(0)}>
                Cancel
              </button>
              <button className="rounded border border-cyber-red/40 px-4 py-2 text-cyber-red" onClick={() => (resetStep === 1 ? setResetStep(2) : confirmReset())}>
                {resetStep === 1 ? 'Continue' : 'Reset Everything'}
              </button>
            </>
          }
        >
          <p>{resetStep === 1 ? 'This clears local XP, task completions, schedules, logs, and achievements.' : 'This cannot be undone. Confirm reset to reseed the tracker.'}</p>
        </Modal>
      )}
    </div>
  );
}

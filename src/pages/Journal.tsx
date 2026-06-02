import { format, parseISO, startOfWeek, addDays } from 'date-fns';
import { BookOpen, Download, Eye, EyeOff, Lock, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { journalPrompts } from '../data/journalPrompts';
import { useAppStore } from '../store/useAppStore';
import type { JournalEntry, JournalStats } from '../types';
import { todayKey } from '../utils/dateUtils';
import { renderMarkdown } from '../utils/markdownParser';

const blankEntry = (date: string): JournalEntry => ({
  id: 0,
  entry_date: date,
  title: '',
  mood: 3,
  energy: 3,
  what_i_learned: '',
  what_was_hard: '',
  what_i_will_do_tomorrow: '',
  free_write: '',
  tags: '',
  word_count: 0,
  is_starred: 0,
  is_locked: 0,
  lock_hint: '',
  created_at: '',
  updated_at: ''
});

const moodOptions = [
  { value: 1, icon: 'X', label: 'Exhausted', color: 'var(--accent-red)' },
  { value: 2, icon: '-', label: 'Tired', color: 'var(--accent-amber)' },
  { value: 3, icon: '=', label: 'Neutral', color: 'var(--text-muted)' },
  { value: 4, icon: '+', label: 'Good', color: 'var(--accent-teal)' },
  { value: 5, icon: '*', label: 'Energized', color: 'var(--accent-cyan)' }
];

const energyOptions = [
  { value: 1, icon: '~', label: 'Scattered' },
  { value: 2, icon: '.', label: 'Distracted' },
  { value: 3, icon: 'O', label: 'Focused' },
  { value: 4, icon: '!', label: 'Sharp' },
  { value: 5, icon: '#', label: 'In The Zone' }
];

const presetTags = ['iam', 's3', 'networking', 'lab', 'reading', 'stuck', 'win', 'ctf', 'pentest', 'k8s', 'docker', 'iac', 'milestone'];

function countWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function entryWordCount(entry: JournalEntry) {
  return countWords([entry.title, entry.what_i_learned, entry.what_was_hard, entry.what_i_will_do_tomorrow, entry.free_write, entry.tags].join(' '));
}

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function Journal() {
  const selectedJournalDate = useAppStore((state) => state.selectedJournalDate);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [stats, setStats] = useState<JournalStats | null>(null);
  const [selectedDate, setSelectedDate] = useState(selectedJournalDate ?? todayKey());
  const [entry, setEntry] = useState<JournalEntry>(() => blankEntry(selectedJournalDate ?? todayKey()));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'starred' | 'tags'>('all');
  const [activeTag, setActiveTag] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [preview, setPreview] = useState(false);
  const [lockedTarget, setLockedTarget] = useState<JournalEntry | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<number[]>([]);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const lastSaved = useRef('');

  const tags = useMemo(() => entry.tags.split(',').map((tag) => tag.trim()).filter(Boolean), [entry.tags]);
  const allTags = useMemo(() => Array.from(new Set([...presetTags, ...entries.flatMap((item) => item.tags.split(',').map((tag) => tag.trim()).filter(Boolean))])), [entries]);
  const today = todayKey();

  const refresh = useCallback(async () => {
    const [nextEntries, nextStats] = await Promise.all([window.electronAPI.journal.getAll(500, 0), window.electronAPI.journal.getStats()]);
    setEntries(nextEntries);
    setStats(nextStats);
  }, []);

  const loadEntry = useCallback(async (date: string) => {
    const loaded = (await window.electronAPI.journal.getOne(date)) ?? blankEntry(date);
    setSelectedDate(date);
    setEntry(loaded);
    lastSaved.current = JSON.stringify(loaded);
    setSaveState('idle');
    setPreview(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    loadEntry(selectedJournalDate ?? today);
  }, [loadEntry, selectedJournalDate, today]);

  useEffect(() => {
    const payload = JSON.stringify(entry);
    if (payload === lastSaved.current) return;
    const hasContent = entry.title || entry.what_i_learned || entry.what_was_hard || entry.what_i_will_do_tomorrow || entry.free_write || entry.tags || entry.is_starred || entry.is_locked;
    if (!hasContent) return;
    setSaveState('saving');
    const timer = window.setTimeout(async () => {
      const saved = await window.electronAPI.journal.upsert(selectedDate, entry);
      if (saved.streak?.usedFreeze) {
        window.electronAPI.notify("Operator's Log", `Streak freeze used. ${saved.streak.streak_freezes} remaining this month.`);
      }
      setEntry(saved);
      lastSaved.current = JSON.stringify(saved);
      setSaveState('saved');
      refresh();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [entry, refresh, selectedDate]);

  const filteredEntries = useMemo(() => {
    const term = search.toLowerCase();
    return entries.filter((item) => {
      if (filter === 'starred' && item.is_starred !== 1) return false;
      if (activeTag && !item.tags.toLowerCase().split(',').map((tag) => tag.trim()).includes(activeTag.toLowerCase())) return false;
      if (!term) return true;
      return [item.title, item.what_i_learned, item.what_was_hard, item.what_i_will_do_tomorrow, item.free_write, item.tags].some((value) => value.toLowerCase().includes(term));
    });
  }, [activeTag, entries, filter, search]);

  const weekMood = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const byDate = new Map(entries.map((item) => [item.entry_date, item]));
    return Array.from({ length: 7 }, (_, index) => {
      const date = format(addDays(start, index), 'yyyy-MM-dd');
      return { date, entry: byDate.get(date) };
    });
  }, [entries]);

  const prompt = useMemo(() => journalPrompts[new Date(selectedDate).getDate() % journalPrompts.length], [selectedDate]);
  const showPrompt = selectedDate === today && entry.id === 0 && !entry.title && !entry.what_i_learned && !entry.what_was_hard && !entry.what_i_will_do_tomorrow && !entry.free_write;

  function addTag(raw: string) {
    const next = raw.trim().replace(/^#/, '').toLowerCase();
    if (!next || tags.includes(next)) return;
    setEntry((current) => ({ ...current, tags: [...tags, next].join(',') }));
    setTagDraft('');
  }

  function removeTag(tag: string) {
    setEntry((current) => ({ ...current, tags: current.tags.split(',').map((item) => item.trim()).filter((item) => item && item !== tag).join(',') }));
  }

  async function selectEntry(item: JournalEntry) {
    if (item.is_locked && !unlockedIds.includes(item.id)) {
      setLockedTarget(item);
      setPin('');
      setPinError(false);
      return;
    }
    loadEntry(item.entry_date);
  }

  async function verifyPin() {
    if (!lockedTarget || Date.now() < cooldownUntil) return;
    const result = await window.electronAPI.journal.verifyPin(await sha256(pin));
    if (result.valid) {
      setUnlockedIds((ids) => [...ids, lockedTarget.id]);
      setLockedTarget(null);
      loadEntry(lockedTarget.entry_date);
      setAttempts(0);
      return;
    }
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setPinError(true);
    setPin('');
    window.setTimeout(() => setPinError(false), 450);
    if (nextAttempts >= 5) setCooldownUntil(Date.now() + 30000);
  }

  async function deleteEntry() {
    if (!entry.id || !confirm("Delete this Operator's Log entry?")) return;
    await window.electronAPI.journal.delete(entry.id);
    await refresh();
    loadEntry(today);
  }

  async function toggleStar() {
    if (entry.id) {
      const saved = await window.electronAPI.journal.toggleStar(entry.id);
      setEntry(saved);
      lastSaved.current = JSON.stringify(saved);
      refresh();
    } else {
      setEntry((current) => ({ ...current, is_starred: current.is_starred ? 0 : 1 }));
    }
  }

  const titlePreview = (item: JournalEntry) => item.is_locked && !unlockedIds.includes(item.id) ? 'Locked Operator Log' : (item.title || item.what_i_learned || 'Untitled mission').slice(0, 44);

  return (
    <div className="journal-shell grid h-full min-h-0 gap-4 xl:grid-cols-[240px_minmax(0,1fr)_260px] lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="journal-left min-h-0 rounded border border-[var(--border-subtle)] bg-[rgba(255,255,255,0.025)] p-3 max-md:hidden">
        <div className="mb-3 font-display text-[11px] uppercase text-cyber-muted">Mission Logs</div>
        <button
          className={`mb-3 flex w-full items-center justify-center gap-2 rounded border px-3 py-2 font-display text-[11px] uppercase ${entries.some((item) => item.entry_date === today) ? 'border-cyber-green/40 text-cyber-green' : 'border-cyber-cyan/40 text-cyber-cyan'}`}
          onClick={() => loadEntry(today)}
        >
          <Plus size={14} /> Today's Log
        </button>
        <label className="mb-3 flex items-center gap-2 rounded border border-[var(--border-subtle)] bg-cyber-secondary px-2">
          <Search size={14} className="text-cyber-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search logs..." className="w-full bg-transparent py-2 text-xs outline-none" />
        </label>
        <div className="mb-3 grid grid-cols-3 gap-1 text-[10px]">
          {(['all', 'starred', 'tags'] as const).map((item) => (
            <button key={item} className={`rounded border px-2 py-1 uppercase ${filter === item ? 'border-cyber-cyan text-cyber-cyan' : 'border-white/10 text-cyber-muted'}`} onClick={() => setFilter(item)}>
              {item === 'starred' ? 'Starred' : item}
            </button>
          ))}
        </div>
        <div className="max-h-[calc(100vh-330px)] space-y-2 overflow-y-auto pr-1">
          {filteredEntries.map((item) => (
            <button key={item.id} className={`journal-list-item w-full text-left ${item.entry_date === selectedDate ? 'active' : ''}`} onClick={() => selectEntry(item)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[10px] uppercase text-cyber-muted">{format(parseISO(item.entry_date), 'EEE dd MMM')}</span>
                <span className="flex items-center gap-1 text-cyber-muted">{item.is_locked ? <Lock size={12} /> : null}{item.is_starred ? <Star size={12} className="text-cyber-amber" /> : null}</span>
              </div>
              <div className={`mt-1 text-xs ${item.is_locked && !unlockedIds.includes(item.id) ? 'blur-[2px]' : ''}`}>{titlePreview(item)}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {item.tags.split(',').filter(Boolean).slice(0, 2).map((tag) => <span key={tag} className="tag-pill">#{tag.trim()}</span>)}
              </div>
            </button>
          ))}
        </div>
        <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
          <button className="mb-2 flex w-full items-center justify-center gap-2 rounded border border-white/10 px-2 py-2 text-[11px] text-cyber-muted hover:text-cyber-cyan" onClick={() => window.electronAPI.journal.exportMarkdown()}>
            <Download size={14} /> Export Markdown
          </button>
          <div className="text-[11px] text-cyber-muted">{stats?.total_entries ?? 0} entries - {stats?.total_words ?? 0} words</div>
        </div>
      </aside>

      <main className="min-h-0 overflow-y-auto rounded border border-[var(--border-subtle)] bg-[rgba(255,255,255,0.02)] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="font-display text-sm uppercase text-cyber-cyan">{format(parseISO(selectedDate), 'EEEE - dd MMM yyyy')}</div>
          <div className="flex items-center gap-2">
            <span className={`save-indicator ${saveState}`}>{saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : 'Idle'}</span>
            <button className="rounded border border-white/10 p-2 text-cyber-muted hover:text-cyber-cyan" onClick={toggleStar} title="Star Operator's Log"><Star size={16} fill={entry.is_starred ? 'currentColor' : 'none'} /></button>
            <button className="rounded border border-white/10 p-2 text-cyber-muted hover:text-cyber-cyan" onClick={() => setEntry((current) => ({ ...current, is_locked: current.is_locked ? 0 : 1 }))} title="Lock Operator's Log"><Lock size={16} className={entry.is_locked ? 'text-cyber-cyan' : ''} /></button>
            <button className="rounded border border-cyber-red/30 p-2 text-cyber-red" onClick={deleteEntry} title="Delete Operator's Log"><Trash2 size={16} /></button>
          </div>
        </div>
        <input value={entry.title} onChange={(event) => setEntry((current) => ({ ...current, title: event.target.value }))} placeholder="Mission title (optional)" className="mb-4 w-full border-0 border-b border-[var(--border-subtle)] bg-transparent pb-2 text-lg outline-none focus:border-cyber-cyan/50" />
        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <Selector label="Mood" value={entry.mood} options={moodOptions} onChange={(mood) => setEntry((current) => ({ ...current, mood }))} />
          <Selector label="Focus" value={entry.energy} options={energyOptions} onChange={(energy) => setEntry((current) => ({ ...current, energy }))} />
        </div>
        {showPrompt && (
          <div className="mb-4 rounded border border-cyber-amber/25 bg-cyber-amber/5 p-3">
            <div className="mb-1 font-display text-[11px] uppercase text-cyber-amber">Today's Prompt</div>
            <p className="text-sm text-cyber-text">{prompt}</p>
            <button className="mt-2 rounded border border-cyber-amber/30 px-3 py-1 text-[11px] text-cyber-amber" onClick={() => setEntry((current) => ({ ...current, free_write: prompt + '\n\n' }))}>Use This</button>
          </div>
        )}
        <JournalField label="What I Learned Today" value={entry.what_i_learned} minHeight={80} placeholder="What new concept, command, or technique clicked today? Even small insights count." onChange={(value) => setEntry((current) => ({ ...current, what_i_learned: value }))} />
        <JournalField label="What Was Hard" value={entry.what_was_hard} minHeight={80} placeholder="What confused you? Where did you get stuck? Naming the obstacle is the first step to defeating it." onChange={(value) => setEntry((current) => ({ ...current, what_was_hard: value }))} />
        <JournalField label="Tomorrow's Mission" value={entry.what_i_will_do_tomorrow} minHeight={60} placeholder="What is the ONE thing you will focus on tomorrow? Keep it specific." onChange={(value) => setEntry((current) => ({ ...current, what_i_will_do_tomorrow: value }))} />
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="font-display text-[11px] uppercase text-cyber-muted">Free Write</div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-cyber-muted">{countWords(entry.free_write)} words</span>
              <button className="flex items-center gap-1 rounded border border-white/10 px-2 py-1 text-[11px] text-cyber-muted hover:text-cyber-cyan" onClick={() => setPreview((value) => !value)}>
                {preview ? <EyeOff size={13} /> : <Eye size={13} />} Preview
              </button>
            </div>
          </div>
          {preview ? <div className="markdown-preview" dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.free_write) }} /> : <textarea className="journal-textarea" style={{ minHeight: 120 }} value={entry.free_write} placeholder="Anything else - links, commands, random thoughts, frustrations, wins. This is your space." onChange={(event) => setEntry((current) => ({ ...current, free_write: event.target.value }))} />}
        </div>
        <div className="mb-4">
          <div className="mb-2 font-display text-[11px] uppercase text-cyber-muted"># Tags</div>
          <div className="flex flex-wrap items-center gap-2 rounded border border-[var(--border-subtle)] p-2">
            {tags.map((tag) => <span key={tag} className="tag-pill">#{tag}<button className="remove-tag" onClick={() => removeTag(tag)}><X size={10} /></button></span>)}
            <input value={tagDraft} onChange={(event) => setTagDraft(event.target.value)} onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ',') {
                event.preventDefault();
                addTag(tagDraft);
              }
            }} placeholder="Add tag..." className="min-w-[140px] flex-1 bg-transparent py-1 outline-none" />
          </div>
          {tagDraft && <div className="mt-2 flex flex-wrap gap-1">{allTags.filter((tag) => tag.includes(tagDraft.toLowerCase())).slice(0, 6).map((tag) => <button key={tag} className="tag-pill" onClick={() => addTag(tag)}>#{tag}</button>)}</div>}
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-cyber-muted">
          <span>Entry word count: {entryWordCount(entry)} words</span>
          <span>First written: {entry.created_at ? format(new Date(entry.created_at.replace(' ', 'T')), 'h:mm a') : 'Not saved yet'}</span>
        </div>
      </main>

      <aside className="journal-right min-h-0 space-y-4 overflow-y-auto max-xl:hidden">
        <div className="glass-card p-4">
          <div className="font-display text-[11px] uppercase text-cyber-amber">Writing Streak</div>
          <div className={`mt-2 font-display text-4xl text-cyber-cyan ${(stats?.current_streak ?? 0) >= 3 ? 'streak-pulse' : ''}`}>{stats?.current_streak ?? 0}</div>
          <div className="mt-1 text-xs text-cyber-muted">Longest: {stats?.longest_streak ?? 0} days</div>
          <div className="mt-2 text-xs text-cyber-muted" title="Streak freezes automatically protect your streak if you miss a day. Resets monthly.">Freezes remaining: {stats?.streak_freezes ?? 2} / 2</div>
        </div>
        <div className="glass-card p-4">
          <div className="mb-3 font-display text-[11px] uppercase text-cyber-muted">Mood This Week</div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {weekMood.map((day) => <div key={day.date} className={day.date === today ? 'border-b border-cyber-cyan pb-1' : 'pb-1'}><div className="font-display text-[10px] text-cyber-muted">{format(parseISO(day.date), 'EEE')}</div><div className="mt-1 text-cyber-cyan">{day.entry ? moodOptions[day.entry.mood - 1]?.icon : '-'}</div></div>)}
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="mb-3 font-display text-[11px] uppercase text-cyber-muted">Top Tags</div>
          <div className="flex flex-wrap gap-2">
            {(stats?.most_used_tags ?? []).map((tag, index) => <button key={tag} className="tag-pill" style={{ fontSize: `${11 + Math.max(0, 3 - index) * 0.5}px` }} onClick={() => { setActiveTag(tag); setFilter('tags'); }}>#{tag}</button>)}
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="mb-3 font-display text-[11px] uppercase text-cyber-muted">Quick Stats</div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="Entries" value={stats?.total_entries ?? 0} />
            <Stat label="Words" value={stats?.total_words ?? 0} />
            <Stat label="Avg mood" value={stats?.avg_mood ?? 0} />
            <Stat label="Starred" value={stats?.starred_count ?? 0} />
          </div>
        </div>
      </aside>

      {lockedTarget && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80">
          <div className={`glass-card w-[320px] p-5 text-center ${pinError ? 'pin-shake' : ''}`}>
            <div className="mb-2 flex items-center justify-center gap-2 font-display text-sm text-cyber-cyan"><Lock size={16} /> Locked Entry</div>
            {lockedTarget.lock_hint ? <div className="mb-3 text-xs text-cyber-muted">Hint: {lockedTarget.lock_hint}</div> : null}
            <div className="mb-3 flex justify-center gap-2">
              {[0, 1, 2, 3].map((index) => <input key={index} className={`pin-box ${pinError ? 'error' : ''}`} value={pin[index] ?? ''} maxLength={1} inputMode="numeric" onChange={(event) => {
                const digit = event.target.value.replace(/\D/g, '').slice(-1);
                setPin((value) => (value.slice(0, index) + digit + value.slice(index + 1)).slice(0, 4));
              }} />)}
            </div>
            {pinError ? <div className="mb-2 text-xs text-cyber-red">Access denied</div> : null}
            {Date.now() < cooldownUntil ? <div className="mb-2 text-xs text-cyber-amber">Cooldown active. Try again shortly.</div> : null}
            <div className="flex justify-center gap-2">
              <button className="rounded border border-white/10 px-3 py-2 text-cyber-muted" onClick={() => setLockedTarget(null)}>Cancel</button>
              <button className="rounded border border-cyber-cyan/40 px-3 py-2 text-cyber-cyan" disabled={pin.length < 4} onClick={verifyPin}>Unlock</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Selector({ label, value, options, onChange }: { label: string; value: number; options: Array<{ value: number; icon: string; label: string; color?: string }>; onChange: (value: number) => void }) {
  return (
    <div>
      <div className="mb-2 font-display text-[11px] uppercase text-cyber-muted">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => <button key={option.value} className={`mood-btn ${value === option.value ? 'selected' : ''}`} style={{ color: option.color }} onClick={() => onChange(option.value)} title={option.label}>{option.icon}</button>)}
      </div>
    </div>
  );
}

function JournalField({ label, value, placeholder, minHeight, onChange }: { label: string; value: string; placeholder: string; minHeight: number; onChange: (value: string) => void }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-display text-[11px] uppercase text-cyber-muted">{label}</div>
        <span className="text-[11px] text-cyber-muted">{countWords(value)} words</span>
      </div>
      <textarea className="journal-textarea" style={{ minHeight }} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-[var(--border-subtle)] p-2">
      <div className="text-[10px] uppercase text-cyber-muted">{label}</div>
      <div className="font-display text-lg text-cyber-cyan">{value}</div>
    </div>
  );
}

import { Download, FilePlus2, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

const STORAGE_KEY = 'cloud-security-tracker-notepad';

function nowLabel() {
  return new Date().toISOString();
}

function blankNote(): Note {
  return {
    id: String(Date.now()),
    title: 'Untitled note',
    body: '',
    updatedAt: nowLabel()
  };
}

function readNotes(): Note[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? (JSON.parse(stored) as Note[]) : [];
    return parsed.length ? parsed : [blankNote()];
  } catch {
    return [blankNote()];
  }
}

function writeNotes(notes: Note[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function Notepad() {
  const [notes, setNotes] = useState<Note[]>(() => readNotes());
  const [selectedId, setSelectedId] = useState(() => readNotes()[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const selected = notes.find((note) => note.id === selectedId) ?? notes[0];

  useEffect(() => {
    writeNotes(notes);
  }, [notes]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    if (!term) return notes;
    return notes.filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(term));
  }, [notes, search]);

  function updateSelected(data: Partial<Note>) {
    setNotes((current) =>
      current.map((note) => (note.id === selected.id ? { ...note, ...data, updatedAt: nowLabel() } : note))
    );
  }

  function addNote() {
    const note = blankNote();
    setNotes((current) => [note, ...current]);
    setSelectedId(note.id);
  }

  function deleteNote() {
    if (!selected || notes.length === 1 || !confirm('Delete this note?')) return;
    const remaining = notes.filter((note) => note.id !== selected.id);
    setNotes(remaining);
    setSelectedId(remaining[0].id);
  }

  function exportNote() {
    if (!selected) return;
    const content = `${selected.title}\n\n${selected.body}`;
    const anchor = document.createElement('a');
    anchor.href = `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
    anchor.download = `${selected.title.trim().replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '') || 'note'}.txt`;
    anchor.click();
  }

  if (!selected) return null;

  return (
    <div className="grid h-full min-h-0 gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="min-h-0 rounded border border-[var(--border-subtle)] bg-[rgba(255,255,255,0.025)] p-3">
        <div className="mb-3 flex items-center justify-between">
          <div className="font-display text-sm uppercase text-cyber-cyan">Notepad</div>
          <button className="rounded border border-cyber-cyan/30 p-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={addNote} title="New note">
            <FilePlus2 size={16} />
          </button>
        </div>
        <label className="mb-3 flex items-center gap-2 rounded border border-[var(--border-subtle)] bg-cyber-secondary px-2">
          <Search size={14} className="text-cyber-muted" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes..." className="w-full bg-transparent py-2 text-xs outline-none" />
        </label>
        <div className="max-h-[calc(100vh-205px)] space-y-2 overflow-y-auto pr-1">
          {filtered.map((note) => (
            <button
              key={note.id}
              className={`w-full rounded border-l-2 px-3 py-3 text-left transition-all ${
                note.id === selected.id
                  ? 'border-l-cyber-cyan bg-[rgba(122,162,247,0.08)] text-cyber-text'
                  : 'border-l-transparent hover:bg-[rgba(255,255,255,0.03)]'
              }`}
              onClick={() => setSelectedId(note.id)}
            >
              <div className="truncate text-sm">{note.title || 'Untitled note'}</div>
              <div className="mt-1 truncate text-[11px] text-cyber-muted">{note.body || 'Empty note'}</div>
            </button>
          ))}
        </div>
      </aside>

      <main className="flex min-h-0 flex-col rounded border border-[var(--border-subtle)] bg-[rgba(255,255,255,0.02)] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl text-cyber-text">Notepad</h1>
            <p className="mt-1 text-xs text-cyber-muted">Scratch notes saved locally on this machine.</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 rounded border border-white/10 px-3 py-2 text-cyber-muted hover:text-cyber-cyan" onClick={exportNote}>
              <Download size={16} /> Export
            </button>
            <button className="flex items-center gap-2 rounded border border-cyber-red/30 px-3 py-2 text-cyber-red disabled:opacity-40" disabled={notes.length === 1} onClick={deleteNote}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
        <input
          value={selected.title}
          onChange={(event) => updateSelected({ title: event.target.value })}
          placeholder="Note title"
          className="mb-4 w-full border-0 border-b border-[var(--border-subtle)] bg-transparent pb-2 text-xl outline-none focus:border-cyber-cyan/50"
        />
        <textarea
          value={selected.body}
          onChange={(event) => updateSelected({ body: event.target.value })}
          placeholder="Type anything you need to keep handy..."
          className="journal-textarea min-h-0 flex-1 resize-none text-sm"
        />
        <div className="mt-3 text-[11px] text-cyber-muted">
          {selected.body.trim().split(/\s+/).filter(Boolean).length} words - Saved {new Date(selected.updatedAt).toLocaleTimeString()}
        </div>
      </main>
    </div>
  );
}

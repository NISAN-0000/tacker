import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { cheatCommands, type CheatCommand } from '../data/cheatsheetData';

const filters: Array<{ id: 'all' | CheatCommand['category']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'aws-cli', label: 'AWS CLI' },
  { id: 'gcp-cli', label: 'GCP CLI' },
  { id: 'azure-cli', label: 'Azure CLI' },
  { id: 'kubernetes', label: 'Kubernetes' },
  { id: 'docker', label: 'Docker' },
  { id: 'nmap', label: 'Nmap' },
  { id: 'recon', label: 'Recon' },
  { id: 'iac', label: 'IaC' },
  { id: 'forensics', label: 'Forensics' }
];

const categoryColors: Record<CheatCommand['category'], string> = {
  'aws-cli': 'var(--accent-amber)',
  'gcp-cli': 'var(--accent-cyan)',
  'azure-cli': 'var(--accent-teal)',
  kubernetes: 'var(--accent-purple)',
  docker: 'var(--accent-teal)',
  nmap: 'var(--accent-red)',
  recon: 'var(--accent-green)',
  iac: 'var(--accent-amber)',
  forensics: 'var(--accent-red)'
};

function CommandCard({ command }: { command: CheatCommand }) {
  const [copied, setCopied] = useState(false);
  const [flagsOpen, setFlagsOpen] = useState(false);

  async function copyCommand() {
    await navigator.clipboard.writeText(command.command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <article className="glass-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span
          className="rounded border px-2 py-1 text-[10px] uppercase"
          style={{ color: categoryColors[command.category], borderColor: `${categoryColors[command.category]}66`, backgroundColor: `${categoryColors[command.category]}14` }}
        >
          {command.category}
        </span>
        {command.danger && <span className="rounded border border-cyber-red/40 px-2 py-1 text-[10px] uppercase text-cyber-red">⚠️ Destructive</span>}
      </div>
      <h2 className="mb-3 font-display text-[13px] text-cyber-text">{command.title}</h2>
      <div className="command-block pr-24">
        {command.command}
        <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={copyCommand}>
          {copied ? (
            <span className="inline-flex items-center gap-1">
              <Check size={12} /> Copied
            </span>
          ) : (
            <Copy size={12} />
          )}
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyber-muted">{command.description}</p>
      {!!command.flags?.length && (
        <div className="mt-3">
          <button className="text-xs text-cyber-cyan" onClick={() => setFlagsOpen((value) => !value)}>
            {flagsOpen ? '- Hide flags' : '+ Show flags'}
          </button>
          {flagsOpen && (
            <table className="mt-2 w-full text-left text-xs">
              <tbody>
                {command.flags.map((flag) => (
                  <tr key={flag.flag} className="border-t border-white/5">
                    <td className="py-2 pr-3 font-mono text-cyber-cyan">{flag.flag}</td>
                    <td className="py-2 text-cyber-muted">{flag.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </article>
  );
}

export function CheatSheet() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | CheatCommand['category']>('all');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return cheatCommands.filter((command) => {
      const categoryMatch = category === 'all' || command.category === category;
      const textMatch = !term || [command.title, command.command, command.description].some((value) => value.toLowerCase().includes(term));
      return categoryMatch && textMatch;
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-6 -mt-6 border-b border-[var(--border-subtle)] bg-cyber-bg/95 px-6 py-5 backdrop-blur">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl">Command Cheat Sheet</h1>
            <p className="mt-1 text-sm text-cyber-muted">Searchable cloud security command reference.</p>
          </div>
          <span className="rounded border border-[var(--border-subtle)] px-3 py-2 text-xs text-cyber-muted">
            Showing {filtered.length} / {cheatCommands.length} commands
          </span>
        </div>
        <div className="flex flex-col gap-3 xl:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded border border-[var(--border-subtle)] bg-cyber-secondary px-3 py-2">
            <Search size={16} className="text-cyber-muted" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              placeholder="Search title, command, or description..."
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.id}
                className={`rounded border px-3 py-2 text-xs uppercase ${
                  category === filter.id ? 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan' : 'border-[var(--border-subtle)] text-cyber-muted hover:text-cyber-text'
                }`}
                onClick={() => setCategory(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {filtered.map((command) => (
          <CommandCard key={command.id} command={command} />
        ))}
        {filtered.length === 0 && <div className="glass-card p-6 text-sm text-cyber-muted">No commands match that filter.</div>}
      </div>
    </div>
  );
}

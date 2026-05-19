import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { RotateCcw, SkipForward } from 'lucide-react';
import { randomSnippet, type TypingSnippet } from '../data/typingSnippets';
import { useRoadmapStore } from '../store/useRoadmapStore';
import type { Milestone, SaveTypingSessionResult, TypingOverallStats, TypingPersonalBest, TypingSession } from '../types';

type TypingCategory = TypingSnippet['category'];

const categories: Array<{ id: TypingCategory; label: string }> = [
  { id: 'commands', label: 'Commands' },
  { id: 'concepts', label: 'Concepts' },
  { id: 'config', label: 'Config' },
  { id: 'code', label: 'Code' },
  { id: 'quotes', label: 'Quotes' }
];

const ignoredKeys = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape', 'Enter']);

function wpmColor(wpm: number) {
  if (wpm < 40) return 'var(--accent-red)';
  if (wpm < 70) return 'var(--accent-amber)';
  if (wpm < 90) return 'var(--accent-cyan)';
  if (wpm < 100) return '#FFD700';
  return 'var(--accent-purple)';
}

function accuracyColor(accuracy: number) {
  if (accuracy >= 95) return 'var(--success)';
  if (accuracy >= 80) return 'var(--accent-amber)';
  return 'var(--accent-red)';
}

function difficultyBadge(snippet: TypingSnippet) {
  if (snippet.difficulty === 1) return { label: 'EASY', color: 'var(--success)' };
  if (snippet.difficulty === 2) return { label: 'MED', color: 'var(--accent-amber)' };
  return { label: 'HARD', color: 'var(--accent-red)' };
}

function finalMetrics(snippet: TypingSnippet, startTime: number | null, endTime: number | null, errors: number) {
  const elapsedMs = Math.max(1000, (endTime ?? Date.now()) - (startTime ?? Date.now()));
  const elapsedMinutes = elapsedMs / 60000;
  const rawWpm = Math.round(snippet.text.length / 5 / elapsedMinutes);
  const errorPenalty = errors / elapsedMinutes;
  const wpm = Math.max(0, Math.round(rawWpm - errorPenalty));
  const accuracy = Math.round(((snippet.text.length - errors) / snippet.text.length) * 100);
  return { wpm, rawWpm, accuracy, seconds: Math.max(1, Math.round(elapsedMs / 1000)) };
}

function StatBox({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="glass-card p-4">
      <div className="text-[11px] uppercase text-cyber-muted">{label}</div>
      <div className="mt-2 font-display text-4xl" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

export function TypingPractice() {
  const refreshAll = useRoadmapStore((state) => state.refreshAll);
  const [category, setCategory] = useState<TypingCategory>('commands');
  const [snippet, setSnippet] = useState<TypingSnippet>(() => randomSnippet('commands'));
  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [errorSet, setErrorSet] = useState<Set<number>>(() => new Set());
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAccuracy, setLiveAccuracy] = useState(100);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sessions, setSessions] = useState<TypingSession[]>([]);
  const [personalBests, setPersonalBests] = useState<TypingPersonalBest[]>([]);
  const [overallStats, setOverallStats] = useState<TypingOverallStats | null>(null);
  const [saveResult, setSaveResult] = useState<SaveTypingSessionResult | null>(null);
  const sessionSaved = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const badge = difficultyBadge(snippet);
  const categoryBest = personalBests.find((best) => best.snippet_category === category)?.best_wpm ?? 0;
  const allTimeBest = overallStats?.all_time_best_wpm ?? 0;
  const final = isFinished ? finalMetrics(snippet, startTime, endTime, errorSet.size) : null;

  const reset = useCallback((nextSnippet?: TypingSnippet) => {
    if (nextSnippet) setSnippet(nextSnippet);
    setTyped('');
    setStartTime(null);
    setEndTime(null);
    setIsFinished(false);
    setErrorSet(new Set());
    setLiveWpm(0);
    setLiveAccuracy(100);
    setElapsedSeconds(0);
    setSaveResult(null);
    sessionSaved.current = false;
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const loadCategory = useCallback(
    (nextCategory: TypingCategory) => {
      setCategory(nextCategory);
      reset(randomSnippet(nextCategory));
    },
    [reset]
  );

  const loadHistory = useCallback(async () => {
    const [recent, bests, overall] = await Promise.all([
      window.electronAPI.getTypingSessions(20),
      window.electronAPI.getTypingPersonalBests(),
      window.electronAPI.getTypingOverallStats()
    ]);
    setSessions(recent);
    setPersonalBests(bests);
    setOverallStats(overall);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || ignoredKeys.has(event.key) || event.key.startsWith('F')) return;
      if (isFinished) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        setTyped((current) => current.slice(0, -1));
        return;
      }
      if (event.key.length !== 1) return;

      event.preventDefault();
      const now = Date.now();
      if (!startTime) setStartTime(now);

      setTyped((current) => {
        if (current.length >= snippet.text.length) return current;
        const index = current.length;
        const next = current + event.key;
        if (event.key !== snippet.text[index]) {
          setErrorSet((currentErrors) => new Set(currentErrors).add(index));
        }
        if (next.length === snippet.text.length) {
          setEndTime(now);
          setIsFinished(true);
        }
        return next;
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFinished, snippet, startTime]);

  useEffect(() => {
    if (!startTime || isFinished) return;
    const interval = window.setInterval(() => {
      const elapsed = Math.max(1, (Date.now() - startTime) / 1000);
      const words = typed.length / 5;
      setLiveWpm(Math.round((words / elapsed) * 60));
      setLiveAccuracy(Math.round(((typed.length - errorSet.size) / Math.max(typed.length, 1)) * 100));
      setElapsedSeconds(Math.round(elapsed));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [errorSet.size, isFinished, startTime, typed.length]);

  useEffect(() => {
    if (!isFinished || !final || sessionSaved.current) return;
    sessionSaved.current = true;
    window.electronAPI
      .saveTypingSession({
        snippet_id: snippet.id,
        snippet_category: snippet.category,
        wpm: final.wpm,
        raw_wpm: final.rawWpm,
        accuracy: final.accuracy,
        errors: errorSet.size,
        duration_seconds: final.seconds,
        chars_typed: snippet.text.length
      })
      .then(async (result) => {
        setSaveResult(result);
        await Promise.all([loadHistory(), refreshAll()]);
      });
  }, [errorSet.size, final, isFinished, loadHistory, refreshAll, snippet]);

  const chartData = useMemo(
    () =>
      sessions
        .slice()
        .reverse()
        .map((session, index) => ({
          label: `${index + 1}`,
          wpm: session.wpm,
          accuracy: session.accuracy
        })),
    [sessions]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl">Typing Practice</h1>
        <p className="mt-1 text-sm text-cyber-muted">Cybersecurity typing drills for commands, config, code, and concepts.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(280px,2fr)]">
        <section className="glass-card p-5">
          <div className="mb-4 flex flex-wrap gap-4 border-b border-white/10">
            {categories.map((item) => (
              <button
                key={item.id}
                className={`pb-3 text-sm ${category === item.id ? 'border-b-2 border-cyber-cyan text-cyber-cyan' : 'text-cyber-muted hover:text-cyber-text'}`}
                onClick={() => loadCategory(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mb-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded border px-2 py-1 font-display text-[10px]" style={{ borderColor: `${badge.color}66`, color: badge.color }}>
                {badge.label}
              </span>
              <span className="text-cyber-text">{snippet.label}</span>
            </div>
            <span className="text-cyber-muted">{snippet.text.length} chars</span>
          </div>

          <div className="relative" onClick={() => inputRef.current?.focus()}>
            <input ref={inputRef} className="absolute inset-0 z-10 h-full w-full opacity-0" value="" onChange={() => undefined} aria-label="Typing input" />
            <div className="relative min-h-[180px] whitespace-pre-wrap rounded bg-cyber-secondary p-6 font-mono text-[15px] leading-8">
              {!startTime && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-cyber-muted">Click here or press any key to begin...</div>}
              {snippet.text.split('').map((char, index) => {
                const reached = index < typed.length;
                const wrong = errorSet.has(index);
                const current = index === typed.length;
                return (
                  <span key={`${snippet.id}-${index}`}>
                    {current && <span className="typing-cursor" />}
                    <span className={reached ? (wrong ? 'text-cyber-red underline' : 'text-cyber-cyan') : 'text-cyber-muted'}>{char}</span>
                  </span>
                );
              })}
              {typed.length === snippet.text.length && <span className="typing-cursor" />}
            </div>

            {isFinished && final && (
              <div className="absolute inset-0 z-20 flex flex-col justify-center rounded border border-[var(--border-subtle)] bg-[rgba(26,27,38,0.96)] p-6">
                {saveResult?.isPersonalBest && <div className="mb-4 text-center font-display text-lg" style={{ color: '#FFD700' }}>🏆 NEW PERSONAL BEST!</div>}
                <div className="grid gap-3 sm:grid-cols-5">
                  <StatBox label="WPM" value={final.wpm} color={wpmColor(final.wpm)} />
                  <StatBox label="Raw" value={final.rawWpm} color="var(--accent-cyan)" />
                  <StatBox label="Accuracy" value={`${final.accuracy}%`} color={accuracyColor(final.accuracy)} />
                  <StatBox label="Errors" value={errorSet.size} color={errorSet.size ? 'var(--accent-red)' : 'var(--success)'} />
                  <StatBox label="Time" value={`${final.seconds}s`} color="var(--text-primary)" />
                </div>
                <div className="mt-4 text-center font-display text-2xl text-cyber-cyan">+{saveResult?.xpGained ?? 0} XP</div>
                {!!saveResult?.milestonesUnlocked.length && (
                  <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
                    {saveResult.milestonesUnlocked.map((milestone: Milestone) => (
                      <span key={milestone.id} className="rounded border border-white/10 px-2 py-1">
                        {milestone.icon} {milestone.title}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-5 flex justify-center gap-3">
                  <button className="rounded border border-white/10 px-4 py-2 text-cyber-text hover:bg-white/5" onClick={() => reset()}>
                    Try Again
                  </button>
                  <button className="rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={() => reset(randomSnippet(category))}>
                    New Snippet
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button className="flex items-center gap-2 rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={() => reset(randomSnippet(category))}>
              <RotateCcw size={16} /> New Snippet
            </button>
            <button className="flex items-center gap-2 rounded border border-white/10 px-4 py-2 text-cyber-text hover:bg-white/5" onClick={() => reset(randomSnippet(category))}>
              <SkipForward size={16} /> Skip
            </button>
          </div>
        </section>

        <aside className="space-y-4">
          <StatBox label="WPM" value={liveWpm} color={wpmColor(liveWpm)} />
          <StatBox label="Accuracy" value={`${liveAccuracy}%`} color={accuracyColor(liveAccuracy)} />
          <StatBox label="Errors" value={errorSet.size} color={errorSet.size ? 'var(--accent-red)' : 'var(--success)'} />
          <StatBox label="Time" value={`${elapsedSeconds}s`} color="var(--text-primary)" />
          <div className="glass-card p-4">
            <div className="font-display text-sm text-cyber-cyan">PB: {categoryBest} WPM</div>
            <div className="mt-2 font-display text-sm text-cyber-muted">ALL TIME: {allTimeBest} WPM</div>
          </div>
        </aside>
      </div>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">WPM Over Time</h2>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={chartData}>
            <XAxis dataKey="label" stroke="var(--text-muted)" />
            <YAxis yAxisId="wpm" stroke="var(--accent-cyan)" />
            <YAxis yAxisId="accuracy" orientation="right" stroke="var(--accent-amber)" domain={[0, 100]} />
            <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-glow)', color: 'var(--text-primary)' }} />
            <Line yAxisId="wpm" type="monotone" dataKey="wpm" stroke="#7aa2f7" strokeWidth={2} dot={false} />
            <Line yAxisId="accuracy" type="monotone" dataKey="accuracy" stroke="#e0af68" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </section>

      <section className="glass-card p-5">
        <h2 className="mb-4 font-display text-lg">Recent Sessions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-[11px] uppercase text-cyber-muted">
              <tr>
                <th className="py-2">Date</th>
                <th>Category</th>
                <th>WPM</th>
                <th>Accuracy</th>
                <th>Time</th>
                <th>PB</th>
              </tr>
            </thead>
            <tbody>
              {sessions.slice(0, 10).map((session) => (
                <tr key={session.id} className="border-b border-white/5">
                  <td className="py-2 text-cyber-muted">{session.session_date}</td>
                  <td className="capitalize">{session.snippet_category}</td>
                  <td className="font-display text-cyber-cyan">{session.wpm}</td>
                  <td>{session.accuracy}%</td>
                  <td>{session.duration_seconds}s</td>
                  <td>{session.is_personal_best ? '⭐' : ''}</td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-cyber-muted">
                    No typing sessions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

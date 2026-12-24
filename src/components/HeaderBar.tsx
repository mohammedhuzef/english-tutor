import {
  Award,
  BarChart3,
  Bot,
  Clock,
  Cpu,
  Flame,
  MessagesSquare,
  UserCheck,
  Wand2,
} from 'lucide-react';
import type { AppView, CefrLevel, ServerEngineStatus } from '../types/tutor.ts';

interface HeaderBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  cefrLevel: CefrLevel;
  streakDays: number;
  todayMinutes: number;
  dailyMinutesTarget: number;
  serverStatus: ServerEngineStatus;
  useServerAi: boolean;
  onToggleServerAi: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof MessagesSquare }> = [
  { id: 'conversation', label: 'Assistant Talk', icon: MessagesSquare },
  { id: 'coach', label: 'Grammar Coach', icon: Wand2 },
  { id: 'progress', label: 'Progress & CEFR', icon: BarChart3 },
  { id: 'assessment', label: 'Level Check', icon: UserCheck },
];

export function HeaderBar({
  activeView,
  onSelectView,
  cefrLevel,
  streakDays,
  todayMinutes,
  dailyMinutesTarget,
  serverStatus,
  useServerAi,
  onToggleServerAi,
}: HeaderBarProps) {
  const aiActive = serverStatus.aiConfigured && useServerAi;

  return (
    <header
      className="surface-card"
      style={{
        padding: '12px 18px',
        marginBottom: '14px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
        <div
          aria-hidden="true"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #2dd4bf, #6366f1)',
            display: 'grid',
            placeItems: 'center',
            color: '#06121a',
            boxShadow: '0 6px 20px rgba(45, 212, 191, 0.35)',
          }}
        >
          <Bot size={20} />
        </div>
        <div>
          <h1
            className="display-heading"
            style={{ margin: 0, fontSize: '1.25rem', lineHeight: 1.15 }}
          >
            VocaLoom <span style={{ color: 'var(--teal-300)', fontWeight: 500 }}>· Aria</span>
          </h1>
          <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Personal Voice English Tutor Assistant
          </p>
        </div>
      </div>

      <nav aria-label="Studio modes">
        <div
          role="tablist"
          aria-label="Tutor views"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            padding: '4px',
            borderRadius: '12px',
            background: 'rgba(10, 14, 34, 0.72)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const selected = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectView(item.id)}
                className={`btn ${selected ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '7px 12px', fontSize: '0.84rem' }}
              >
                <Icon size={15} aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
        <span className="pill pill-teal" title="Current CEFR proficiency band">
          <Award size={14} aria-hidden="true" />
          CEFR {cefrLevel}
        </span>
        <span className="pill pill-amber" title="Daily speaking streak">
          <Flame size={14} aria-hidden="true" />
          {streakDays}d
        </span>
        <span className="pill" title="Daily speaking goal progress">
          <Clock size={13} aria-hidden="true" />
          {todayMinutes}/{dailyMinutesTarget}m
        </span>
        {serverStatus.aiConfigured ? (
          <button
            type="button"
            className={`pill ${aiActive ? 'pill-indigo' : ''}`}
            style={{ cursor: 'pointer' }}
            onClick={onToggleServerAi}
            aria-pressed={aiActive}
            title="Toggle optional server-side AI adapter"
          >
            <Cpu size={14} aria-hidden="true" />
            {aiActive ? `AI: ${serverStatus.model ?? 'Server'}` : 'Offline Engine'}
          </button>
        ) : (
          <span
            className="pill"
            title="Running deterministic offline coaching engine (no server API key configured)"
          >
            <Cpu size={14} aria-hidden="true" />
            Offline Engine
          </span>
        )}
      </div>
    </header>
  );
}

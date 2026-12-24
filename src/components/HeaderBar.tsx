import {
  Award,
  BarChart3,
  Cpu,
  Flame,
  MessagesSquare,
  Sparkles,
  UserCheck,
  Wand2,
} from 'lucide-react';
import type { AppView, CefrLevel, ServerEngineStatus } from '../types/tutor.ts';

interface HeaderBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  cefrLevel: CefrLevel;
  streakDays: number;
  serverStatus: ServerEngineStatus;
  useServerAi: boolean;
  onToggleServerAi: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof MessagesSquare }> = [
  { id: 'conversation', label: 'Conversation Friend', icon: MessagesSquare },
  { id: 'coach', label: 'Grammar Coach', icon: Wand2 },
  { id: 'progress', label: 'Progress & CEFR', icon: BarChart3 },
  { id: 'assessment', label: 'Profile & Level Check', icon: UserCheck },
];

export function HeaderBar({
  activeView,
  onSelectView,
  cefrLevel,
  streakDays,
  serverStatus,
  useServerAi,
  onToggleServerAi,
}: HeaderBarProps) {
  const aiActive = serverStatus.aiConfigured && useServerAi;

  return (
    <header
      className="surface-card"
      style={{
        padding: '14px 18px',
        marginBottom: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            aria-hidden="true"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2dd4bf, #6366f1)',
              display: 'grid',
              placeItems: 'center',
              color: '#06121a',
              boxShadow: '0 6px 20px rgba(45, 212, 191, 0.35)',
            }}
          >
            <Sparkles size={20} />
          </div>
          <div>
            <h1
              className="display-heading"
              style={{ margin: 0, fontSize: '1.35rem', lineHeight: 1.15 }}
            >
              VocaLoom
            </h1>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Voice-First English Communication Studio
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <span className="pill pill-teal" title="Current CEFR proficiency band">
            <Award size={14} aria-hidden="true" />
            CEFR {cefrLevel}
          </span>
          <span className="pill pill-amber" title="Daily speaking streak">
            <Flame size={14} aria-hidden="true" />
            {streakDays}d streak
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
              {aiActive
                ? `AI Active (${serverStatus.model ?? 'Server'})`
                : 'Offline Engine (AI Ready)'}
            </button>
          ) : (
            <span
              className="pill"
              title="Running deterministic offline coaching engine (no server API key configured)"
            >
              <Cpu size={14} aria-hidden="true" />
              Offline Coaching Engine
            </span>
          )}
        </div>
      </div>

      <nav aria-label="Studio modes">
        <div
          role="tablist"
          aria-label="Tutor views"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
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
                className={`btn ${selected ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 14px', fontSize: '0.88rem' }}
              >
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

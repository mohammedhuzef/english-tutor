import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.tsx';

describe('VocaLoom App integration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ aiConfigured: false, providerLabel: null, model: null }),
      }),
    );
  });

  afterEach(async () => {
    await act(async () => {
      root?.unmount();
    });
    container.remove();
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('renders Assistant Tutor UI, switches all tabs, and processes Grammar Coach & Conversation flows', async () => {
    root = createRoot(container);

    await act(async () => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('VocaLoom');
    expect(container.textContent).toContain('Aria');
    expect(container.textContent).toContain('Offline Engine');

    const tabs = () => Array.from(container.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];

    // 1. Test Topic Category filter + Conversation Friend (Assistant Talk) fallback turn
    const careerChip = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Career',
    );
    expect(careerChip).toBeTruthy();
    await act(async () => {
      careerChip?.click();
    });
    expect(container.textContent).toContain('Pitching an Idea Clearly');

    const fallbackOpen = () =>
      Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Fallback Input'),
      );
    expect(fallbackOpen()).toBeTruthy();

    await act(async () => {
      fallbackOpen()?.click();
    });

    const convSample = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('morning walks'),
    );
    expect(convSample).toBeTruthy();

    await act(async () => {
      convSample?.click();
    });

    expect(container.textContent).toContain('Aria · Tutor');
    expect(container.textContent).toContain('You (Spoken)');

    // 2. Test Grammar Coach tab, starter shadowing chips, and Retry Correction rendering
    await act(async () => {
      tabs().find((t) => t.textContent?.includes('Grammar Coach'))?.click();
    });
    expect(container.textContent).toContain('Spoken Grammar & Pronunciation Lab');
    expect(container.textContent).toContain('Yesterday I finished my project early');

    await act(async () => {
      fallbackOpen()?.click();
    });

    const grammarSample = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes("Yesterday I didn't went"),
    );
    await act(async () => {
      grammarSample?.click();
    });

    expect(container.textContent).toContain('Natural Corrected English');
    expect(container.textContent).toContain("didn't go");
    expect(container.textContent).toContain('Copy Corrected');
    expect(container.textContent).toContain('Retry Correction');

    // 3. Test Progress & CEFR and Level Check start/cancel flow
    await act(async () => {
      tabs().find((t) => t.textContent?.includes('Progress & CEFR'))?.click();
    });
    expect(container.textContent).toContain('CEFR Proficiency Ladder');
    expect(container.textContent).toContain('Copy Progress Summary');
    expect(container.textContent).toContain('/ 7 unlocked');

    await act(async () => {
      tabs().find((t) => t.textContent?.includes('Level Check'))?.click();
    });
    expect(container.textContent).toContain('Voice-First CEFR Level Assessment');

    const startAssessBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Start Level Assessment'),
    );
    await act(async () => {
      startAssessBtn?.click();
    });
    expect(container.textContent).toContain('Step 1 of 4');

    const cancelAssessBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cancel Assessment'),
    );
    await act(async () => {
      cancelAssessBtn?.click();
    });
    expect(container.textContent).toContain('Start Level Assessment');
  });

  it('captures spoken input via Web Speech API recognition and triggers tutor reply, plus surfaces mic errors inline', async () => {
    const mockInstance = {
      continuous: false,
      interimResults: false,
      lang: 'en-US',
      maxAlternatives: 1,
      onstart: null as (() => void) | null,
      onresult: null as ((ev: unknown) => void) | null,
      onerror: null as ((ev: { error: string }) => void) | null,
      onend: null as (() => void) | null,
      start: () => {
        mockInstance.onstart?.();
      },
      stop: () => {
        mockInstance.onend?.();
      },
      abort: () => {},
    };

    function MockSpeechRecognition() {
      return mockInstance;
    }

    vi.stubGlobal('SpeechRecognition', MockSpeechRecognition);

    root = createRoot(container);
    await act(async () => {
      root.render(<App />);
    });

    const orbBtn = container.querySelector('.orb-button') as HTMLButtonElement;
    expect(orbBtn).toBeTruthy();

    await act(async () => {
      orbBtn.click();
    });

    expect(container.textContent).toContain('LISTENING');

    await act(async () => {
      mockInstance.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: true,
            length: 1,
            0: { transcript: 'I usually drink coffee and plan my day', confidence: 0.95 },
          },
        },
      });
    });

    expect(container.textContent).toContain('I usually drink coffee and plan my day');

    const sendNowBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Send Speech Now'),
    );
    expect(sendNowBtn).toBeTruthy();

    await act(async () => {
      sendNowBtn?.click();
    });

    expect(container.textContent).toContain('You (Spoken)');
    expect(container.textContent).toContain('Aria · Tutor');

    // Simulate a browser speech network error and ensure inline orb alert surfaces
    await act(async () => {
      mockInstance.onerror?.({ error: 'network' });
    });

    expect(container.textContent).toContain('network');
    expect(container.textContent).toContain('Use Voice-Free Fallback');
  });
});

import { describe, expect, it } from 'vitest';
import { isSettingEnabled, resolveImageKeyNavAction } from './imageKeyNav.js';

function makeEvent(overrides = {}) {
  return {
    key: '',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    repeat: false,
    targetTag: 'div',
    isContentEditable: false,
    ...overrides,
  };
}

function makeCtx(overrides = {}) {
  return {
    adKeyEnabled: true,
    arrowKeyEnabled: true,
    previewType: 'image',
    scale: 1,
    hasPrompt: false,
    hasPrevious: true,
    hasNext: true,
    ...overrides,
  };
}

describe('isSettingEnabled', () => {
  it('treats undefined, null, and true as enabled, and false as disabled', () => {
    expect(isSettingEnabled(undefined)).toBe(true);
    expect(isSettingEnabled(null)).toBe(true);
    expect(isSettingEnabled(true)).toBe(true);
    expect(isSettingEnabled(false)).toBe(false);
  });
});

describe('resolveImageKeyNavAction A/D keys', () => {
  it('maps a/A to previous and d/D to next when enabled at scale 1 on image preview', () => {
    expect(resolveImageKeyNavAction(makeEvent({ key: 'a' }), makeCtx())).toBe('previous');
    expect(resolveImageKeyNavAction(makeEvent({ key: 'A' }), makeCtx())).toBe('previous');
    expect(resolveImageKeyNavAction(makeEvent({ key: 'd' }), makeCtx())).toBe('next');
    expect(resolveImageKeyNavAction(makeEvent({ key: 'D' }), makeCtx())).toBe('next');
  });

  it('returns null when adKeyEnabled is false', () => {
    const ctx = makeCtx({ adKeyEnabled: false });
    for (const key of ['a', 'A', 'd', 'D']) {
      expect(resolveImageKeyNavAction(makeEvent({ key }), ctx)).toBe(null);
    }
  });

  it('ignores Ctrl/Meta/Alt modified A/D and Arrow keys', () => {
    const mods = [{ ctrlKey: true }, { metaKey: true }, { altKey: true }];
    for (const m of mods) {
      expect(resolveImageKeyNavAction(makeEvent({ key: 'a', ...m }), makeCtx())).toBe(null);
      expect(resolveImageKeyNavAction(makeEvent({ key: 'D', ...m }), makeCtx())).toBe(null);
      expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowLeft', ...m }), makeCtx())).toBe(null);
      expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowRight', ...m }), makeCtx())).toBe(null);
    }
  });

  it('ignores event.repeat on all four keys', () => {
    for (const key of ['a', 'A', 'd', 'D', 'ArrowLeft', 'ArrowRight']) {
      expect(resolveImageKeyNavAction(makeEvent({ key, repeat: true }), makeCtx())).toBe(null);
    }
  });

  it('ignores A/D when focus is in input, textarea, select, or contentEditable', () => {
    for (const tag of ['input', 'textarea', 'select', 'INPUT']) {
      expect(resolveImageKeyNavAction(makeEvent({ key: 'a', targetTag: tag }), makeCtx())).toBe(null);
      expect(resolveImageKeyNavAction(makeEvent({ key: 'D', targetTag: tag }), makeCtx())).toBe(null);
    }
    expect(resolveImageKeyNavAction(makeEvent({ key: 'd', isContentEditable: true }), makeCtx())).toBe(null);
  });
});

describe('resolveImageKeyNavAction Arrow keys', () => {
  it('maps ArrowLeft/ArrowRight when arrowKeyEnabled is true', () => {
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowLeft' }), makeCtx())).toBe('previous');
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowRight' }), makeCtx())).toBe('next');
  });

  it('returns null when arrowKeyEnabled is false so legacy path can run', () => {
    const ctx = makeCtx({ arrowKeyEnabled: false });
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowLeft' }), ctx)).toBe(null);
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowRight' }), ctx)).toBe(null);
  });

  it('is independent from adKeyEnabled toggle', () => {
    const ctx = makeCtx({ adKeyEnabled: false, arrowKeyEnabled: true });
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowRight' }), ctx)).toBe('next');
    expect(resolveImageKeyNavAction(makeEvent({ key: 'd' }), ctx)).toBe(null);
    const ctx2 = makeCtx({ adKeyEnabled: true, arrowKeyEnabled: false });
    expect(resolveImageKeyNavAction(makeEvent({ key: 'd' }), ctx2)).toBe('next');
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowRight' }), ctx2)).toBe(null);
  });
});

describe('resolveImageKeyNavAction guards and boundaries', () => {
  it('suppresses all four keys when zoomed (scale > 1)', () => {
    for (const scale of [1.01, 1.5, 2, 4]) {
      for (const key of ['a', 'd', 'ArrowLeft', 'ArrowRight']) {
        expect(resolveImageKeyNavAction(makeEvent({ key }), makeCtx({ scale }))).toBe(null);
      }
    }
  });

  it('returns null when a prompt is open', () => {
    const ctx = makeCtx({ hasPrompt: true });
    for (const key of ['a', 'd', 'ArrowLeft', 'ArrowRight']) {
      expect(resolveImageKeyNavAction(makeEvent({ key }), ctx)).toBe(null);
    }
  });

  it('returns null for non-image preview types', () => {
    for (const pt of ['video', 'audio', 'pdf', 'editor', 'markdownViewer', 'text', 'preview']) {
      for (const key of ['a', 'd', 'ArrowLeft', 'ArrowRight']) {
        expect(resolveImageKeyNavAction(makeEvent({ key }), makeCtx({ previewType: pt }))).toBe(null);
      }
    }
  });

  it('respects hasPrevious and hasNext boundaries independently', () => {
    expect(resolveImageKeyNavAction(makeEvent({ key: 'a' }), makeCtx({ hasPrevious: false }))).toBe(null);
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowLeft' }), makeCtx({ hasPrevious: false }))).toBe(null);
    expect(resolveImageKeyNavAction(makeEvent({ key: 'd' }), makeCtx({ hasPrevious: false }))).toBe('next');

    expect(resolveImageKeyNavAction(makeEvent({ key: 'd' }), makeCtx({ hasNext: false }))).toBe(null);
    expect(resolveImageKeyNavAction(makeEvent({ key: 'ArrowRight' }), makeCtx({ hasNext: false }))).toBe(null);
    expect(resolveImageKeyNavAction(makeEvent({ key: 'a' }), makeCtx({ hasNext: false }))).toBe('previous');
  });

  it('returns null for unrelated keys', () => {
    for (const key of ['Escape', ' ', 'Enter', 'ArrowUp', 'ArrowDown', 'w', 's', 'x']) {
      expect(resolveImageKeyNavAction(makeEvent({ key }), makeCtx())).toBe(null);
    }
  });
});

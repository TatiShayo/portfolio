'use client';

import { useMemo, useEffect } from 'react';

/**
 * Imperative handle for the command palette.
 *
 * Nav used to open it by synthesizing a KeyboardEvent
 * (`new KeyboardEvent('keydown', { key: 'k', metaKey: true })`), which only
 * worked because it happened to match CommandPalette's exact key detection —
 * no shared contract, and it would break silently if that detection changed.
 *
 * This dispatches a dedicated CustomEvent instead, so the caller expresses
 * intent ("open the palette") rather than impersonating a keystroke.
 */

export const PALETTE_EVENT = 'tati:command-palette';
export type PaletteDetail = 'open' | 'close' | 'toggle';

function emit(detail: PaletteDetail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<PaletteDetail>(PALETTE_EVENT, { detail }));
}

export interface CommandPaletteApi {
  open: () => void;
  close: () => void;
  toggle: () => void;
}

/** Stable API object — safe to call from render bodies and event handlers. */
export function useCommandPalette(): CommandPaletteApi {
  return useMemo(
    () => ({ open: () => emit('open'), close: () => emit('close'), toggle: () => emit('toggle') }),
    [],
  );
}

/**
 * Subscribes to imperative palette requests. Returns nothing — the subscriber
 * owns the state and applies the requested transition.
 */
export function useCommandPaletteRequests(apply: (detail: PaletteDetail) => void) {
  useEffect(() => {
    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<PaletteDetail>).detail;
      if (detail === 'open' || detail === 'close' || detail === 'toggle') apply(detail);
    };
    window.addEventListener(PALETTE_EVENT, onEvent);
    return () => window.removeEventListener(PALETTE_EVENT, onEvent);
  }, [apply]);
}

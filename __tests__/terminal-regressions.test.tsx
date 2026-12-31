import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import React from 'react';
import Terminal from '@/components/Terminal';
import ShortcutsHelp from '@/components/ShortcutsHelp';

/**
 * Regression tests for the Terminal audit fixes.
 *
 * Several of these guard against crashes (prototype-chain lookups) and keyboard
 * traps, which are the class of bug that only shows up under real interaction.
 */

describe('Terminal — prototype-chain lookups must not crash the page', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('`cat` on an Object.prototype member reports "No such file", not a crash', async () => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    for (const bogus of ['__proto__', 'toString', 'constructor', 'hasOwnProperty', 'valueOf']) {
      await act(async () => {
        fireEvent.change(input, { target: { value: `cat ${bogus}` } });
        fireEvent.submit(input.closest('form')!);
      });
    }

    // Every one should be an error line, and the component should still mount.
    const errors = await screen.findAllByText(/No such file/);
    expect(errors.length).toBe(5);
    expect(screen.getByRole('log')).toBeInTheDocument();
  });

  it('`term-theme` on an Object.prototype member is rejected', async () => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    await act(async () => {
      fireEvent.change(input, { target: { value: 'term-theme toString' } });
      fireEvent.submit(input.closest('form')!);
    });

    expect(await screen.findByText(/Usage: term-theme/i)).toBeInTheDocument();
    expect(localStorage.getItem('tati-terminal-theme-v1')).toBeNull();
  });

  it('`term-theme amber` still works', async () => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    await act(async () => {
      fireEvent.change(input, { target: { value: 'term-theme amber' } });
      fireEvent.submit(input.closest('form')!);
    });

    expect(await screen.findByText(/Terminal theme → amber/i)).toBeInTheDocument();
    expect(localStorage.getItem('tati-terminal-theme-v1')).toBe('amber');
  });
});

describe('Terminal — keyboard behaviour', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('does not trap Shift+Tab in the input', async () => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    // Previously the handler called preventDefault() on any Tab, so a keyboard
    // user could never leave the terminal input (WCAG 2.1.2).
    const event = new KeyboardEvent('keydown', {
      key: 'Tab', shiftKey: true, bubbles: true, cancelable: true,
    });
    const notCancelled = input.dispatchEvent(event);
    expect(notCancelled).toBe(true);
    expect(event.defaultPrevented).toBe(false);
  });

  it('completes a unique command on Tab', async () => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i) as HTMLInputElement;

    await act(async () => {
      fireEvent.change(input, { target: { value: 'neofet' } });
      fireEvent.keyDown(input, { key: 'Tab' });
    });
    expect(input.value).toBe('neofetch ');
  });

  it('exposes a submit affordance so the form is operable without Enter', async () => {
    render(<Terminal />);
    await screen.findByLabelText(/guest@tati/i);
    expect(screen.getByRole('button', { name: /run command/i })).toBeInTheDocument();
  });

  it('output region is an aria-live log', async () => {
    render(<Terminal />);
    const log = await screen.findByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
  });
});

describe('Terminal — pipe filter parsing', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const run = async (cmd: string) => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);
    await act(async () => {
      fireEvent.change(input, { target: { value: cmd } });
      fireEvent.submit(input.closest('form')!);
    });
  };

  it('`head -N` honours the short flag', async () => {
    await run('skills | head -3');
    // `skills` emits 3 category groups + blank lines; -3 must take exactly 3.
    const log = screen.getByRole('log');
    const lines = log.textContent!.split('\n');
    expect(lines.length).toBe(3);
  });

  it('`head -n 0` produces no output, exactly like a real shell', async () => {
    await run('skills | head -n 0');
    const log = screen.getByRole('log');
    // The command echo is there, but no filtered payload — the fallback-to-10
    // bug meant `head -n 0` printed ten lines instead.
    expect(log.textContent).toContain('guest@tati:~$ skills | head -n 0');
    expect(log.textContent).not.toContain('IT Support & Troubleshooting');
  });

  it('`wc -l` counts newlines, not split length', async () => {
    await run('echo | wc -l');
    // Empty stdout has no newline, so POSIX `wc -l` reports 0 — not 1.
    expect(await screen.findByText('0')).toBeInTheDocument();
  });

  it('keeps stderr visible alongside the pipe result', async () => {
    await run('cat does-not-exist.txt | wc -l');
    // A real shell reports the read failure on stderr and the count on stdout.
    // The old implementation filtered errors out, so the user saw only "1".
    expect(await screen.findByText(/No such file/)).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('`echo __CLEAR__` no longer triggers the clear sentinel', async () => {
    await run('echo __CLEAR__');
    // The magic-string collision made this wipe the screen instead of printing.
    expect(await screen.findByText('__CLEAR__')).toBeInTheDocument();
  });
});

describe('Terminal — navigation command', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('`open <page>` accepts a bare name, not just a leading-slash path', async () => {
    const push = vi.fn();
    // router.push is mocked at module scope by the consumer's mocks.
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    await act(async () => {
      fireEvent.change(input, { target: { value: 'open cv' } });
      fireEvent.submit(input.closest('form')!);
    });

    // Previously `PAGES.includes('cv')` was unreachable, so this printed
    // "Unknown target: cv" even though Tab-completion offered it.
    expect(screen.queryByText(/Unknown target/i)).not.toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it('`open` still reports unknown targets', async () => {
    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    await act(async () => {
      fireEvent.change(input, { target: { value: 'open nowhere' } });
      fireEvent.submit(input.closest('form')!);
    });

    expect(await screen.findByText(/Unknown target/i)).toBeInTheDocument();
  });
});

describe('Terminal — persisted history robustness', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('ignores a persisted value that is not an array', async () => {
    // A tampered / corrupted value used to become the state itself, breaking
    // ArrowUp and the `history` command entirely.
    localStorage.setItem('tati-terminal-history-v1', '"abcd"');

    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    await act(async () => {
      fireEvent.keyDown(input, { key: 'ArrowUp' });
    });
    expect((input as HTMLInputElement).value).toBe('');
  });

  it('restores an array of strings', async () => {
    localStorage.setItem('tati-terminal-history-v1', JSON.stringify(['help', 'skills']));

    render(<Terminal />);
    const input = await screen.findByLabelText(/guest@tati/i);

    await act(async () => {
      fireEvent.keyDown(input, { key: 'ArrowUp' });
    });
    expect((input as HTMLInputElement).value).toBe('skills');
  });

  it('survives a corrupt JSON payload', async () => {
    localStorage.setItem('tati-terminal-history-v1', '{not json');
    expect(() => render(<Terminal />)).not.toThrow();
  });
});

describe('ShortcutsHelp — dialog focus management', () => {
  it('moves focus into the dialog on open and restores it on close', async () => {
    render(<ShortcutsHelp />);

    // A trigger button to hold focus so we can prove restoration.
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();

    await act(async () => {
      fireEvent.keyDown(window, { key: '?' });
    });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    // Focus must actually be inside the dialog — previously it stayed on
    // <body> and Tab walked through the page behind the modal.
    expect(dialog.contains(document.activeElement)).toBe(true);

    await act(async () => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on Escape', async () => {
    render(<ShortcutsHelp />);
    await act(async () => {
      fireEvent.keyDown(window, { key: '?' });
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await act(async () => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });
    // AnimatePresence defers the unmount for the exit transition.
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });
});

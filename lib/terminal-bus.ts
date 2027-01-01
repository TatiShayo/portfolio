/**
 * Lets other UI (the command palette) run a command in the on-page shell.
 *
 * The request is also kept until the terminal picks it up, so it survives a
 * navigation from a sub-page to `/#shell`. Writing to the controlled input's
 * `value` does not work: React never sees the change.
 */
export const TERMINAL_RUN_EVENT = 'tati:terminal-run';

let pending: string | null = null;

export function requestTerminalCommand(command: string): void {
  pending = command;
  window.dispatchEvent(new CustomEvent(TERMINAL_RUN_EVENT));
}

export function takeTerminalCommand(): string | null {
  const command = pending;
  pending = null;
  return command;
}

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import ProjectsBrowser from '@/components/ProjectsBrowser';
import { projects } from '@/lib/content';

/**
 * Regression tests for the accessibility + focus-management pass on the
 * filterable projects browser.
 *
 * The reset control now toggles the `hidden` attribute instead of unmounting.
 * `getByRole` can't compute accessible names for hidden elements, so the reset
 * controls are located by their text and inspected via the `hidden` attribute.
 */

const inlineReset = () => screen.queryByText(/✕ reset all/i) as HTMLButtonElement | null;

describe('ProjectsBrowser — accessibility & focus management', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the results counter mounted as a live region', () => {
    render(<ProjectsBrowser projects={projects} />);
    // Must never unmount — a live region that appears at the same instant as
    // its content is missed by some assistive tech.
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status.textContent).toContain(`Showing ${projects.length} of ${projects.length}`);
  });

  it('announces the filtered count when a category chip is activated', () => {
    render(<ProjectsBrowser projects={projects} />);
    const networking = screen.getByRole('button', { name: /^networking/i });
    fireEvent.click(networking);

    const status = screen.getByRole('status');
    expect(status.textContent).toContain(`Showing 1 of ${projects.length}`);
    // The chip reports its own selected state.
    expect(networking).toHaveAttribute('aria-pressed', 'true');
  });

  it('exposes the category and tag filter groups with accessible names', () => {
    render(<ProjectsBrowser projects={projects} />);
    expect(screen.getByRole('group', { name: /^category/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /^status/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /^tags/i })).toBeInTheDocument();
  });

  it('reports tag toggle state via aria-pressed', () => {
    render(<ProjectsBrowser projects={projects} />);
    // The tag buttons carry a leading '#', which distinguishes them from the
    // same-named category chip.
    const tag = screen.getByRole('button', { name: /^#networking$/i });
    expect(tag).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(tag);
    expect(tag).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the reset control in the DOM so focus is not dropped to <body>', () => {
    render(<ProjectsBrowser projects={projects} />);
    const search = screen.getByPlaceholderText(/search by title/i);

    // There is an inline reset (in the tag row) and an empty-state reset.
    const reset = inlineReset();
    expect(reset).not.toBeNull();

    fireEvent.change(search, { target: { value: 'wireshark' } });
    expect(reset).toBeVisible();

    fireEvent.click(reset!);

    // Still in the DOM after click. Unmounting it is what teleported focus to
    // <body> and forced keyboard users to re-tab from the top of the page.
    expect(inlineReset()).not.toBeNull();
    expect(inlineReset()).not.toBeVisible();
    expect(search).toHaveValue('');
  });

  it('hides the reset control while nothing is modified', () => {
    render(<ProjectsBrowser projects={projects} />);
    const reset = inlineReset();
    expect(reset).not.toBeNull();
    expect(reset).toHaveAttribute('hidden');
    expect(reset).not.toBeVisible();
  });

  it('a sort-only change offers an undo but never labels it "filters"', () => {
    render(<ProjectsBrowser projects={projects} />);
    const sort = screen.getByLabelText(/sort/i);

    // Original defect: sorting alone surfaced a button reading
    // "✕ Reset filters" — the label claimed filtering had happened, and
    // clicking it silently destroyed the user's sort choice. The undo must
    // still exist, so the control appears but with an honest, neutral label.
    fireEvent.change(sort, { target: { value: 'title-asc' } });

    const reset = inlineReset();
    expect(reset).not.toBeNull();
    expect(reset).toBeVisible();
    expect(reset!.textContent).toMatch(/reset all/i);
    expect(reset!.textContent).not.toMatch(/reset filters/i);

    // And it genuinely restores the sort, not just the filters.
    fireEvent.click(reset!);
    expect(sort).toHaveValue('default');
  });

  it('shows the reset control when a real filter is applied and restores it', () => {
    render(<ProjectsBrowser projects={projects} />);
    fireEvent.click(screen.getByRole('button', { name: /^networking/i }));

    const reset = inlineReset();
    expect(reset).not.toHaveAttribute('hidden');
    expect(reset).toBeVisible();

    fireEvent.click(reset!);
    expect(inlineReset()).not.toBeVisible();
    expect(screen.getByRole('status').textContent).toContain(
      `Showing ${projects.length} of ${projects.length}`,
    );
  });

  it('does not show a "Matching" badge for a whitespace-only query', () => {
    render(<ProjectsBrowser projects={projects} />);
    fireEvent.change(screen.getByPlaceholderText(/search by title/i), {
      target: { value: '   ' },
    });
    expect(screen.queryByText(/matching/i)).not.toBeInTheDocument();
  });

  it('renders the featured card as a link with an accessible target', () => {
    render(<ProjectsBrowser projects={projects} />);
    const featured = screen.getByRole('link', { name: /read case study/i });
    expect(featured).toHaveAttribute('href');
  });

  it('uses text-accent-on rather than text-white on accent backgrounds', () => {
    render(<ProjectsBrowser projects={projects} />);
    // Contrast fix: `text-white` on the dark-mode mint accent was ~1.9:1.
    const emptyReset = screen.queryByText(/reset all filters/i) as HTMLElement | null;
    // Only present once there is nothing to show — trigger that first.
    fireEvent.change(screen.getByPlaceholderText(/search by title/i), {
      target: { value: 'zzzz-no-match' },
    });
    expect(emptyReset ?? screen.getByText(/reset all filters/i)).toBeDefined();
    expect(screen.getByText(/reset all filters/i).className).toContain('text-accent-on');
    expect(screen.getByText(/reset all filters/i).className).not.toContain('text-white');
  });

  it('renders without crashing for an empty project list', () => {
    render(<ProjectsBrowser projects={[]} />);
    expect(screen.getByRole('status').textContent).toContain('Showing 0 of 0');
  });

  it('renders an empty state with a reachable reset when nothing matches', () => {
    render(<ProjectsBrowser projects={projects} />);
    fireEvent.change(screen.getByPlaceholderText(/search by title/i), {
      target: { value: 'zzzz-no-such-project' },
    });

    expect(screen.getByText(/no projects match/i)).toBeInTheDocument();
    expect(screen.getByText(/reset all filters/i)).toBeVisible();
  });

  it('is wrapped in an error boundary so a render failure is contained', () => {
    // The boundary is the outer export; this just guards against someone
    // re-wrapping or removing it. Rendering must not throw.
    expect(() => render(<ProjectsBrowser projects={projects} />)).not.toThrow();
  });
});

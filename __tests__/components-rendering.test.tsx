import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import TechBadge from '@/components/TechBadge';
import PrintButton from '@/components/PrintButton';
import SectionHeading from '@/components/SectionHeading';
import ProjectArt from '@/components/ProjectArt';
import ProjectsBrowser from '@/components/ProjectsBrowser';
import RadarChart from '@/components/RadarChart';
import NairobiClock from '@/components/NairobiClock';
import MarqueeTicker from '@/components/MarqueeTicker';
import SpotlightCard from '@/components/SpotlightCard';
import StatsCounter from '@/components/StatsCounter';
import TiltCard from '@/components/TiltCard';
import MobileBottomNav from '@/components/MobileBottomNav';
import ShortcutsHelp from '@/components/ShortcutsHelp';
import ThemeToggle from '@/components/ThemeToggle';
import { projects } from '@/lib/content';

// Component that conditionally throws to test ErrorBoundary
function BuggyComponent({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test rendering crash');
  }
  return <div>Component rendered successfully</div>;
}

describe('React Component Rendering & Resilience', () => {
  describe('ErrorBoundary Component', () => {
    beforeEach(() => {
      // Suppress React error boundary console.error output during intentional test errors
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('renders children when no error occurs', () => {
      render(
        <ErrorBoundary>
          <div>Safe Content</div>
        </ErrorBoundary>
      );
      expect(screen.getByText('Safe Content')).toBeInTheDocument();
    });

    it('catches render errors and displays fallback UI', () => {
      render(
        <ErrorBoundary componentName="TestWidget">
          <BuggyComponent shouldThrow={true} />
        </ErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/TestWidget encountered an error/i)).toBeInTheDocument();
      expect(screen.getByText(/Test rendering crash/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('renders custom fallback function with reset capability', () => {
      const customFallback = ({ error, reset }: { error: Error; reset: () => void }) => (
        <div>
          <span>Custom error: {error.message}</span>
          <button onClick={reset}>Try Again</button>
        </div>
      );

      render(
        <ErrorBoundary fallback={customFallback}>
          <BuggyComponent shouldThrow={true} />
        </ErrorBoundary>
      );

      expect(screen.getByText(/Custom error: Test rendering crash/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });

    it('recovers when reset is triggered', () => {
      let fail = true;
      function DynamicBuggy() {
        if (fail) throw new Error('First attempt failed');
        return <div>Recovered content!</div>;
      }

      const { rerender } = render(
        <ErrorBoundary>
          <DynamicBuggy />
        </ErrorBoundary>
      );

      expect(screen.getByText(/First attempt failed/i)).toBeInTheDocument();

      fail = false;
      const retryButton = screen.getByRole('button', { name: /retry/i });
      fireEvent.click(retryButton);

      rerender(
        <ErrorBoundary>
          <DynamicBuggy />
        </ErrorBoundary>
      );

      expect(screen.getByText('Recovered content!')).toBeInTheDocument();
    });
  });

  describe('TechBadge Component', () => {
    it('renders standard tech badge', () => {
      render(<TechBadge label="React 19" />);
      const badge = screen.getByText('React 19');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveClass('border-border');
    });

    it('renders accent tech badge', () => {
      render(<TechBadge label="Cisco CCNA" accent={true} size="md" />);
      const badge = screen.getByText('Cisco CCNA');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveClass('border-accent');
      expect(badge).toHaveClass('px-3');
    });
  });

  describe('PrintButton Component', () => {
    it('renders print button and calls window.print when clicked', () => {
      const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

      render(<PrintButton label="Print My CV" />);
      const button = screen.getByRole('button', { name: /print my cv/i });
      expect(button).toBeInTheDocument();

      fireEvent.click(button);
      expect(printSpy).toHaveBeenCalledTimes(1);

      printSpy.mockRestore();
    });
  });

  describe('SectionHeading Component', () => {
    it('renders section title and anchor button', () => {
      render(<SectionHeading title="Work History" />);
      expect(screen.getByText('Work History')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /copy link to work history/i })).toBeInTheDocument();
    });

    it('copies section link to clipboard on button click', async () => {
      render(<SectionHeading title="Skills" slug="skills" />);
      const button = screen.getByRole('button', { name: /copy link to skills/i });
      await act(async () => {
        fireEvent.click(button);
      });
      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });
  });

  describe('ProjectArt Component', () => {
    it('renders deterministic SVG element for all 5 categories', () => {
      const categories = ['research', 'networking', 'support', 'data', 'web'] as const;
      categories.forEach((cat) => {
        const { container } = render(
          <ProjectArt seed={`test-seed-${cat}`} category={cat} />
        );
        const svg = container.querySelector('svg');
        expect(svg).toBeInTheDocument();
        expect(svg).toHaveAttribute('viewBox', '0 0 400 140');
      });
    });
  });

  describe('RadarChart Component', () => {
    it('renders accessible figure and SVG radar points', () => {
      const { container } = render(<RadarChart />);
      expect(screen.getByRole('figure')).toBeInTheDocument();
      expect(container.querySelector('svg')).toBeInTheDocument();
      expect(screen.getAllByText(/Support & Systems/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/Networking/i).length).toBeGreaterThan(0);
    });
  });

  describe('NairobiClock Component', () => {
    it('renders Nairobi live clock time', () => {
      render(<NairobiClock />);
      expect(screen.getByText(/EAT · Nairobi/i)).toBeInTheDocument();
    });
  });

  describe('MarqueeTicker Component', () => {
    it('renders marquee keywords with duplicate items for seamless loop', () => {
      const items = ['IT Professional', 'Researcher', 'CCNA'];
      render(<MarqueeTicker items={items} speed={20} />);
      const matches = screen.getAllByText('IT Professional');
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });

    it('toggles pause and play button on click', () => {
      const items = ['IT Support', 'Network Admin'];
      render(<MarqueeTicker items={items} />);
      const pauseBtn = screen.getByLabelText(/pause marquee/i);
      expect(pauseBtn).toBeInTheDocument();

      fireEvent.click(pauseBtn);
      expect(screen.getByLabelText(/resume marquee/i)).toBeInTheDocument();
    });
  });

  describe('SpotlightCard Component', () => {
    it('renders children with spotlight container', () => {
      render(
        <SpotlightCard className="custom-spotlight">
          <div>Card Content</div>
        </SpotlightCard>
      );
      expect(screen.getByText('Card Content')).toBeInTheDocument();
    });
  });

  describe('StatsCounter Component', () => {
    it('renders statistics counters and descriptive labels', () => {
      render(<StatsCounter />);
      expect(screen.getByText(/Years in IT & Research/i)).toBeInTheDocument();
      expect(screen.getByText(/Files Digitized/i)).toBeInTheDocument();
      expect(screen.getByText(/Tickets Resolved/i)).toBeInTheDocument();
      expect(screen.getByText(/On-Time Delivery/i)).toBeInTheDocument();
    });
  });

  describe('TiltCard Component', () => {
    it('renders children wrapped in motion div', () => {
      render(
        <TiltCard>
          <div>Tiltable Card Content</div>
        </TiltCard>
      );
      expect(screen.getByText('Tiltable Card Content')).toBeInTheDocument();
    });
  });

  describe('MobileBottomNav Component', () => {
    it('renders navigation buttons for mobile users', () => {
      render(<MobileBottomNav />);
      expect(screen.getByRole('button', { name: /home/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /about/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /skills/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /projects/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /contact/i })).toBeInTheDocument();
    });
  });

  describe('ShortcutsHelp Component', () => {
    it('opens on ? keypress and renders keyboard shortcuts modal', () => {
      render(<ShortcutsHelp />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Trigger '?' keydown
      fireEvent.keyDown(window, { key: '?' });
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/Keyboard shortcuts/i)).toBeInTheDocument();
      expect(screen.getByText(/Open command palette/i)).toBeInTheDocument();
    });
  });

  describe('ThemeToggle Component', () => {
    it('renders theme toggle button with accessible label', () => {
      render(<ThemeToggle />);
      const button = screen.getByRole('button', { name: /toggle theme/i });
      expect(button).toBeInTheDocument();
    });
  });

  describe('ProjectsBrowser Interactive Component', () => {
    it('renders all projects initially', () => {
      render(<ProjectsBrowser projects={projects} />);
      expect(screen.getByPlaceholderText(/search by title/i)).toBeInTheDocument();
      expect(screen.getByText(/showing/i)).toBeInTheDocument();
    });

    it('filters projects when typing in search query input', () => {
      render(<ProjectsBrowser projects={projects} />);
      const input = screen.getByPlaceholderText(/search by title/i);

      fireEvent.change(input, { target: { value: 'Wireshark' } });

      expect(screen.getByText(/Network Infrastructure Analysis/i)).toBeInTheDocument();
    });

    it('resets filters when clear search button is clicked', () => {
      render(<ProjectsBrowser projects={projects} />);
      const input = screen.getByPlaceholderText(/search by title/i);

      fireEvent.change(input, { target: { value: 'Wireshark' } });
      const clearBtn = screen.getByLabelText(/clear search query/i);
      fireEvent.click(clearBtn);

      expect(input).toHaveValue('');
    });

    it('filters when category chip is clicked', () => {
      render(<ProjectsBrowser projects={projects} />);
      const researchChips = screen.getAllByRole('button', { name: /research & writing/i });
      fireEvent.click(researchChips[0]);

      expect(screen.getByText(/Research & Analysis Portfolio/i)).toBeInTheDocument();
    });

    it('displays empty state message and reset button when search has no matches', () => {
      render(<ProjectsBrowser projects={projects} />);
      const input = screen.getByPlaceholderText(/search by title/i);

      fireEvent.change(input, { target: { value: 'NonExistentTermXYZ123' } });

      expect(screen.getByText(/no projects match your current filters/i)).toBeInTheDocument();

      const resetBtn = screen.getByRole('button', { name: /reset all filters/i });
      fireEvent.click(resetBtn);

      expect(input).toHaveValue('');
    });

    it('changes sorting order when select dropdown changes', () => {
      render(<ProjectsBrowser projects={projects} />);
      const select = screen.getByLabelText(/sort/i);

      fireEvent.change(select, { target: { value: 'title-asc' } });
      expect(select).toHaveValue('title-asc');

      fireEvent.change(select, { target: { value: 'title-desc' } });
      expect(select).toHaveValue('title-desc');
    });
  });
});

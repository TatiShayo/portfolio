'use client';

import { ThemeProvider } from 'next-themes';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ScrollProgress from '@/components/ScrollProgress';
import ScrollToTop from '@/components/ScrollToTop';
import SmoothScroll from '@/components/SmoothScroll';
import CustomCursor from '@/components/CustomCursor';
import LoadingScreen from '@/components/LoadingScreen';
import StickySection from '@/components/StickySection';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import ShortcutsHelp from '@/components/ShortcutsHelp';
import MobileBottomNav from '@/components/MobileBottomNav';
import CommandPalette from '@/components/CommandPalette';
import EasterEggs from '@/components/EasterEggs';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <LoadingScreen />
      <CustomCursor />
      <ScrollProgress />
      <StickySection />
      <KeyboardShortcuts />
      <ShortcutsHelp />
      <CommandPalette />
      <EasterEggs />
      <SmoothScroll>
        <Nav />
        {/* Skip-link target: present on every route. */}
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <Footer />
        <ScrollToTop />
        <MobileBottomNav />
      </SmoothScroll>
    </ThemeProvider>
  );
}

'use client';

import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, User, Wrench, Folder, Briefcase, Mail } from 'lucide-react';
import { navLinks } from '@/lib/content';
import { useActiveSection } from '@/lib/use-active-section';
import { scrollToSection } from '@/lib/scroll-to-section';

const iconMap: Record<string, typeof Home> = {
  Home,
  About: User,
  Skills: Wrench,
  Projects: Folder,
  Experience: Briefcase,
  Contact: Mail,
};

export default function MobileBottomNav() {
  const [isVisible, setIsVisible] = useState(true);
  // Track the previous scroll position in a ref: keeping it in state made the
  // effect re-subscribe (remove + re-add the listener) on every single scroll
  // event.
  const lastScrollYRef = useRef(0);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setIsVisible(currentY < lastScrollYRef.current || currentY < 100);
      lastScrollYRef.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const pathname = usePathname();
  const activeSection = useActiveSection();

  const handleClick = (e: React.MouseEvent, href: string) => {
    if (scrollToSection(href, pathname)) e.preventDefault();
  };

  return (
    <nav
      aria-label="Section navigation"
      className={`
        fixed bottom-0 left-0 right-0 z-50 md:hidden
        bg-bg-primary/95 backdrop-blur-lg border-t border-border
        transition-transform duration-300
        ${isVisible ? 'translate-y-0' : 'translate-y-full'}
      `}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around h-14 px-2">
        {navLinks.map((link) => {
          const sectionId = link.href.replace('#', '');
          const isActive = activeSection === sectionId;
          const Icon = iconMap[link.name] || Home;

          return (
            <Link
              key={link.name}
              href={`/${link.href}`}
              onClick={(e) => handleClick(e, link.href)}
              aria-current={isActive ? 'location' : undefined}
              className={`
                flex flex-col items-center justify-center gap-0.5 flex-1 py-1
                transition-colors duration-200
                ${isActive ? 'text-accent' : 'text-text-tertiary'}
              `}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-[9px] font-mono uppercase tracking-tighter">
                {link.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

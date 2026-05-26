'use client';

import { useState, useEffect } from 'react';
import { Home, User, Wrench, Folder, Briefcase, Mail } from 'lucide-react';
import { navLinks } from '@/lib/content';

const iconMap: Record<string, typeof Home> = {
  Home,
  About: User,
  Skills: Wrench,
  Projects: Folder,
  Experience: Briefcase,
  Contact: Mail,
};

export default function MobileBottomNav() {
  const [activeSection, setActiveSection] = useState('hero');
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setIsVisible(currentY < lastScrollY || currentY < 100);
      setLastScrollY(currentY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Track active section
  useEffect(() => {
    const sections: Element[] = navLinks
      .map((link) => document.querySelector(link.href))
      .filter((el): el is Element => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) setActiveSection(id);
          }
        });
      },
      { rootMargin: '-30% 0px -30% 0px', threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleClick = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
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
            <button
              key={link.name}
              onClick={() => handleClick(link.href)}
              className={`
                flex flex-col items-center justify-center gap-0.5 flex-1 py-1
                transition-colors duration-200
                ${isActive ? 'text-accent' : 'text-text-tertiary'}
              `}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[8px] font-mono uppercase tracking-wider">
                {link.name}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

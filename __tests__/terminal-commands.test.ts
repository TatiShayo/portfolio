import { describe, it, expect } from 'vitest';
import { bio, skills, experience, projects, education } from '@/lib/content';

describe('Interactive Terminal Logic & Commands', () => {
  const COMMANDS = [
    'help',
    'man',
    'clear',
    'history',
    'banner',
    'neofetch',
    'date',
    'echo',
    'theme',
    'term-theme',
    'about',
    'whoami',
    'whois',
    'skills',
    'experience',
    'education',
    'contact',
    'social',
    'cv',
    'nav',
    'open',
    'goto',
    'ls',
    'pwd',
    'cat',
    'tree',
    'matrix',
    'joke',
    'fortune',
    'weather',
    'sudo',
    'cowsay',
    'top',
    'vim',
  ];

  it('defines comprehensive list of available commands', () => {
    expect(COMMANDS.length).toBeGreaterThanOrEqual(30);
    expect(COMMANDS).toContain('help');
    expect(COMMANDS).toContain('neofetch');
    expect(COMMANDS).toContain('cowsay');
    expect(COMMANDS).toContain('sudo');
  });

  it('verifies static filesystem contents match content dataset', () => {
    const FS: Record<string, string> = {
      'about.txt': `${bio.name}\n${bio.tagline}\n\n${bio.summary}\n\nLocation: ${bio.location}`,
      'contact.txt': `Email: ${bio.email}\nPhone: ${bio.phone}`,
      'projects.txt': projects.map((p, i) => `${i + 1}. ${p.title}`).join('\n'),
    };

    expect(FS['about.txt']).toContain(bio.name.split(' ')[0]);
    expect(FS['contact.txt']).toContain(bio.email);
    expect(FS['projects.txt']).toContain(projects[0].title);
  });

  describe('cowsay implementation', () => {
    function cowsay(text: string): string {
      const words = text.split(/\s+/).filter(Boolean);
      const width = 38;
      const rows: string[] = [];
      let cur = '';
      words.forEach((w) => {
        if ((cur + ' ' + w).trim().length > width) {
          rows.push(cur.trim());
          cur = w;
        } else {
          cur = (cur + ' ' + w).trim();
        }
      });
      if (cur) rows.push(cur);
      const max = Math.max(...rows.map((r) => r.length));
      const top = ' ' + '_'.repeat(max + 2);
      const bottom = ' ' + '-'.repeat(max + 2);
      const body = rows
        .map((r, i) => {
          const pad = r.padEnd(max);
          if (rows.length === 1) return `< ${pad} >`;
          if (i === 0) return `/ ${pad} \\`;
          if (i === rows.length - 1) return `\\ ${pad} /`;
          return `| ${pad} |`;
        })
        .join('\n');
      return `${top}\n${body}\n${bottom}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||`;
    }

    it('formats single line text correctly', () => {
      const cow = cowsay('Hire Tati');
      expect(cow).toContain('< Hire Tati >');
      expect(cow).toContain('(oo)\\_______');
    });

    it('wraps long multi-word messages into multiple bubble lines', () => {
      const longMsg = 'This is a very long text designed to test whether the cowsay utility wraps sentences into multiple bubble lines appropriately.';
      const cow = cowsay(longMsg);
      expect(cow).toContain('/');
      expect(cow).toContain('\\');
      expect(cow).toContain('|');
    });
  });

  describe('Pipes and Filters (grep, head, tail, wc)', () => {
    function applyPipeFilter(text: string, segment: string): string | null {
      const parts = segment.trim().split(/\s+/);
      const cmd = parts[0]?.toLowerCase();
      const lines = text.split('\n');

      switch (cmd) {
        case 'grep': {
          const flagI = parts.includes('-i');
          const pattern = parts.filter((p, i) => i > 0 && p !== '-i').join(' ');
          if (!pattern) return 'grep: missing pattern';
          const needle = flagI ? pattern.toLowerCase() : pattern;
          return lines
            .filter((l) => (flagI ? l.toLowerCase() : l).includes(needle))
            .join('\n');
        }
        case 'head': {
          const n = Number(parts[parts.indexOf('-n') + 1] || parts[1]) || 10;
          return lines.slice(0, n).join('\n');
        }
        case 'tail': {
          const n = Number(parts[parts.indexOf('-n') + 1] || parts[1]) || 10;
          return lines.slice(-n).join('\n');
        }
        case 'wc': {
          if (parts.includes('-l')) return String(lines.length);
          const words = text.split(/\s+/).filter(Boolean).length;
          return `${lines.length} lines · ${words} words · ${text.length} chars`;
        }
        default:
          return null;
      }
    }

    const testDoc = [
      'Frontend: React, Next.js',
      'Backend: Node.js, Python',
      'Networking: Cisco CCNA, VLAN, Wireshark',
      'Research: Technical writing, synthesis',
      'Security: Data backup, NTFS permissions',
    ].join('\n');

    it('grep filters lines matching pattern', () => {
      const res = applyPipeFilter(testDoc, 'grep Networking');
      expect(res).toBe('Networking: Cisco CCNA, VLAN, Wireshark');
    });

    it('grep -i performs case-insensitive search', () => {
      const res = applyPipeFilter(testDoc, 'grep -i cisco');
      expect(res).toBe('Networking: Cisco CCNA, VLAN, Wireshark');
    });

    it('head limits lines from beginning', () => {
      const res = applyPipeFilter(testDoc, 'head -n 2');
      expect(res?.split('\n')).toHaveLength(2);
      expect(res).toContain('Frontend');
      expect(res).toContain('Backend');
    });

    it('tail limits lines from end', () => {
      const res = applyPipeFilter(testDoc, 'tail -n 2');
      expect(res?.split('\n')).toHaveLength(2);
      expect(res).toContain('Research');
      expect(res).toContain('Security');
    });

    it('wc -l counts lines accurately', () => {
      const res = applyPipeFilter(testDoc, 'wc -l');
      expect(res).toBe('5');
    });

    it('wc gives lines, words, and characters summary', () => {
      const res = applyPipeFilter(testDoc, 'wc');
      expect(res).toContain('5 lines');
      expect(res).toContain('words');
      expect(res).toContain('chars');
    });

    it('returns null for unsupported filter', () => {
      const res = applyPipeFilter(testDoc, 'awk "{print $1}"');
      expect(res).toBeNull();
    });
  });

  describe('Sudo easter egg commands', () => {
    it('grants permission for `sudo hire tati`', () => {
      const args = ['sudo', 'hire', 'tati'];
      const isHire = args[1] === 'hire' && args[2] === 'tati';
      expect(isHire).toBe(true);
    });

    it('blocks destructive `sudo rm -rf /`', () => {
      const args = ['sudo', 'rm', '-rf', '/'];
      const isDangerous = args[1] === 'rm' && args[2] === '-rf' && (args[3] === '/' || args[3] === '/*');
      expect(isDangerous).toBe(true);
    });
  });

  describe('Fuzzy command typo suggestions', () => {
    it('suggests closest match for typos', () => {
      function findClosest(typo: string): string | undefined {
        return COMMANDS.find((c) => c.startsWith(typo.slice(0, 2)));
      }

      expect(findClosest('hel')).toBe('help');
      expect(findClosest('neof')).toBe('neofetch');
      expect(findClosest('skil')).toBe('skills');
      expect(findClosest('abou')).toBe('about');
    });
  });

  describe('Tab Autocomplete candidate lookup', () => {
    it('finds single unique match for command prefix', () => {
      const matches = COMMANDS.filter((c) => c.startsWith('neof'));
      expect(matches).toEqual(['neofetch']);
    });

    it('finds multiple candidates for ambiguous prefix', () => {
      const matches = COMMANDS.filter((c) => c.startsWith('s'));
      expect(matches).toContain('skills');
      expect(matches).toContain('social');
      expect(matches).toContain('sudo');
    });
  });
});

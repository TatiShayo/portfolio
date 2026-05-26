'use client';

import { useRef, useState, FormEvent, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { bio, socialLinks } from '@/lib/content';
import { iconMap } from '@/lib/social-icons';
import SectionHeading from '@/components/SectionHeading';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

interface InputFieldProps {
  name: string;
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  isFocused: boolean;
  maxLength: number;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  isTextarea?: boolean;
  rows?: number;
}

function InputField({
  name,
  label,
  type = 'text',
  placeholder,
  value,
  isFocused,
  maxLength,
  onFocus,
  onBlur,
  onChange,
  isTextarea = false,
  rows = 4,
}: InputFieldProps) {
  const showFloating = isFocused || value.length > 0;

  return (
    <div className="relative font-mono">
      <label
        htmlFor={name}
        className={`
          absolute left-3 pointer-events-none transition-all duration-200 z-10 text-[10px] uppercase tracking-wider
          ${showFloating
            ? '-top-2.5 text-accent bg-bg-card px-1.5 py-0 font-bold'
            : 'top-3.5 text-text-tertiary'
          }
        `}
      >
        {label}
      </label>
      {isTextarea ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          required
          rows={rows}
          maxLength={maxLength}
          placeholder={showFloating ? placeholder : ''}
          className="
            w-full px-3 py-3.5 bg-bg-card border border-border
            text-text-primary placeholder:text-text-tertiary/40 text-xs font-mono
            outline-none resize-none transition-all duration-200
            focus:border-accent
          "
        />
      ) : (
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          required
          maxLength={maxLength}
          placeholder={showFloating ? placeholder : ''}
          className="
            w-full px-3 py-3.5 bg-bg-card border border-border
            text-text-primary placeholder:text-text-tertiary/40 text-xs font-mono
            outline-none transition-all duration-200
            focus:border-accent
          "
        />
      )}
      {showFloating && maxLength && value.length > maxLength * 0.8 && (
        <span className="absolute right-3 -bottom-4 font-mono text-[9px] text-text-tertiary tabular-nums">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
  );
}

export default function Contact() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: '-100px' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // honeypot — must stay empty
  });

  const [status, setStatus] = useState<
    'idle' | 'transmitting' | 'success' | 'error'
  >('idle');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleLogs]);

  const addLogWithDelay = (text: string, delay: number): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setConsoleLogs((prev) => [...prev, text]);
        resolve();
      }, delay);
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const sanitize = (str: string) => str.replace(/<[^>]*>/g, '').replace(/[<>]/g, '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('transmitting');
    setConsoleLogs([]);

    await addLogWithDelay('> Starting connection...', 100);
    await addLogWithDelay('> Connection established.', 300);
    await addLogWithDelay('> Verifying content... Safe.', 300);
    await addLogWithDelay('> Preparing message...', 200);

    const sanitized = {
      name: sanitize(formData.name),
      email: sanitize(formData.email),
      subject: sanitize(formData.subject),
      message: sanitize(formData.message),
      website: formData.website, // honeypot passed through untouched
    };

    await addLogWithDelay('> Sending message...', 400);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitized),
      });

      if (res.ok) {
        await addLogWithDelay('> Response: 200 OK', 500);
        await addLogWithDelay('> Message delivered successfully.', 300);
        setStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '', website: '' });
      } else if (res.status === 429) {
        await addLogWithDelay('> Error: Rate limit reached (429)', 500);
        setStatus('error');
      } else {
        await addLogWithDelay(`> Error: Message rejected (${res.status})`, 500);
        setStatus('error');
      }
    } catch {
      await addLogWithDelay('> Error: Connection timeout', 500);
      setStatus('error');
    }
  };

  const contactInfo = [
    { icon: Mail, label: 'Email', value: bio.email, href: `mailto:${bio.email}` },
    { icon: Phone, label: 'Phone', value: bio.phone, href: `tel:${bio.phoneE164}` },
    { icon: MapPin, label: 'Location', value: bio.location },
  ];

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="contact" className="py-20 px-4" ref={sectionRef}>
        <SectionHeading title="Let's Connect" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8"
        >
          {/* Left: Contact details */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div variants={itemVariants}>
              <p className="text-xs text-text-secondary leading-relaxed font-sans mb-6">
                Feel free to reach out. I&apos;m open to collaborations, internship opportunities, or general technical requests.
              </p>

              <div className="space-y-0">
                {contactInfo.map((info, idx) => {
                  const Icon = info.icon;
                  const inner = (
                    <div className="flex items-center justify-between py-3 border-b border-border/30 hover:border-accent transition-colors">
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-text-tertiary" />
                        <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">{info.label}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-text-primary">{info.value}</span>
                    </div>
                  );
                  return info.href ? (
                    <a key={idx} href={info.href} className="block">{inner}</a>
                  ) : (
                    <div key={idx}>{inner}</div>
                  );
                })}
              </div>
            </motion.div>

            {/* Social links */}
            <motion.div variants={itemVariants} className="pt-4">
              <p className="font-mono text-[9px] text-text-tertiary uppercase tracking-widest mb-3">
                Connect Online
              </p>
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((link) => {
                  const IconComponent = iconMap[link.icon];
                  return (
                    <a
                      key={link.name}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.name}
                      className="h-9 w-9 flex items-center justify-center border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary hover:border-text-primary transition-colors duration-200"
                    >
                      {IconComponent ? <IconComponent /> : <span className="text-[10px] font-bold">{link.name[0]}</span>}
                    </a>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Right: Form */}
          <motion.div variants={itemVariants} className="lg:col-span-3">
            <div className="brutalist-card p-6 md:p-8 flex flex-col min-h-[380px] h-full">
              <div className="flex items-center justify-between pb-3 border-b border-border mb-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">Message Form</span>
                <span className="font-mono text-[9px] text-accent font-bold uppercase">Open</span>
              </div>

              {status === 'transmitting' || status === 'success' || status === 'error' ? (
                <div className="flex-1 flex flex-col justify-between border border-border p-4 font-mono text-[11px]">
                  <div className="space-y-1.5 overflow-y-auto max-h-[220px]">
                    {consoleLogs.map((log, lIdx) => (
                      <div
                        key={lIdx}
                        className={`${
                          log.toLowerCase().includes('success') || log.toLowerCase().includes('ok')
                            ? 'text-accent font-bold'
                            : log.toLowerCase().includes('error') || log.toLowerCase().includes('timeout')
                            ? 'text-red-600 font-bold'
                            : 'text-text-secondary'
                        }`}
                      >
                        {log}
                      </div>
                    ))}
                    <div ref={consoleEndRef} />
                  </div>

                  {(status === 'success' || status === 'error') && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="pt-4 border-t border-border mt-4 flex items-center justify-between flex-wrap gap-4"
                    >
                      <span className="text-[10px] text-text-tertiary flex items-center gap-1.5 font-mono">
                        {status === 'success' ? (
                          <>
                            <CheckCircle className="h-3.5 w-3.5 text-accent" />
                            <span>Delivered.</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                            <span>Failed.</span>
                          </>
                        )}
                      </span>
                      <button
                        onClick={() => setStatus('idle')}
                        className="px-4 py-2 border border-border text-text-primary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[10px] font-bold uppercase tracking-wider"
                      >
                        Send Another
                      </button>
                    </motion.div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5 flex-1 flex flex-col justify-between" noValidate>
                  {/* Honeypot — bots fill this, humans never see it */}
                  <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Website (leave blank)</label>
                    <input
                      type="text"
                      id="website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>
                  <div className="space-y-5">
                    <InputField
                      name="name"
                      label="Name"
                      placeholder="Your Name"
                      value={formData.name}
                      maxLength={100}
                      isFocused={focusedField === 'name'}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      onChange={handleChange}
                    />
                    <InputField
                      name="email"
                      label="Email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      maxLength={254}
                      isFocused={focusedField === 'email'}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      onChange={handleChange}
                    />
                    <InputField
                      name="subject"
                      label="Subject"
                      placeholder="What is this about?"
                      value={formData.subject}
                      maxLength={200}
                      isFocused={focusedField === 'subject'}
                      onFocus={() => setFocusedField('subject')}
                      onBlur={() => setFocusedField(null)}
                      onChange={handleChange}
                    />
                    <InputField
                      name="message"
                      label="Message"
                      placeholder="Type your message here..."
                      value={formData.message}
                      maxLength={4000}
                      isFocused={focusedField === 'message'}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => setFocusedField(null)}
                      onChange={handleChange}
                      isTextarea
                      rows={4}
                    />
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="btn-press w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-text-primary text-bg-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors duration-200"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      </section>
    </>
  );
}

'use client';

import { useRef, useState, FormEvent } from 'react';
import { motion, useInView } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { bio, socialLinks } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
Mail,
Linkedin: () => (
<svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
</svg>
),
Github: () => (
<svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
</svg>
),
MessageCircle: () => (
<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
</svg>
),
};

const containerVariants = {
hidden: { opacity: 0 },
visible: {
opacity: 1,
transition: {
staggerChildren: 0.1,
},
},
};

const itemVariants = {
hidden: { opacity: 0, y: 30 },
visible: {
opacity: 1,
y: 0,
transition: { duration: 0.5, ease: [0.25, 0.4, 0.25, 1] as const },
},
};

export default function Contact() {
const sectionRef = useRef<HTMLDivElement>(null);
const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

const [formData, setFormData] = useState({
name: '',
email: '',
subject: '',
message: '',
});
const [status, setStatus] = useState<
'idle' | 'sending' | 'success' | 'error'
>('idle');

const handleChange = (
e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
) => {
setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
};

const sanitize = (str: string) => str.replace(/<[^>]*>/g, '').replace(/[<>]/g, '');

const handleSubmit = async (e: FormEvent) => {
e.preventDefault();
setStatus('sending');

const sanitized = {
name: sanitize(formData.name),
email: sanitize(formData.email),
subject: sanitize(formData.subject),
message: sanitize(formData.message),
};

try {
const res = await fetch('/api/contact', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(sanitized),
});

if (res.ok) {
setStatus('success');
setFormData({ name: '', email: '', subject: '', message: '' });
} else {
setStatus('error');
}
} catch {
setStatus('error');
}

// Auto-reset status after 5 seconds
setTimeout(() => setStatus('idle'), 5000);
};

const contactInfo = [
{
icon: Mail,
label: 'Email',
value: bio.email,
href: `mailto:${bio.email}`,
},
{
icon: Phone,
label: 'Phone',
value: bio.phone,
href: `tel:${bio.phone}`,
},
{
icon: MapPin,
label: 'Location',
value: bio.location,
},
];

return (
<section id="contact" className="py-28 px-4 relative" ref={sectionRef}>
{/* Section heading */}
<SectionHeading title="Get In Touch" />

{/* Two-column layout */}
<motion.div
variants={containerVariants}
initial="hidden"
animate={isInView ? 'visible' : 'hidden'}
className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16"
>
{/* Left column: Contact info */}
<div className="lg:col-span-2 space-y-6">
<motion.div variants={itemVariants}>
<h3 className="text-lg font-semibold text-text-primary mb-1">
Contact Information
</h3>
<p className="text-sm text-text-secondary">
Feel free to reach out for collaborations, opportunities, or just
a friendly hello.
</p>
</motion.div>

{/* Info cards */}
<motion.div variants={itemVariants} className="space-y-4">
{contactInfo.map((info) => {
const Icon = info.icon;
const content = (
<div className="flex items-start gap-4 p-4 rounded-xl bg-bg-card border border-border hover:border-accent/30 transition-colors duration-300">
<div className="flex-shrink-0 h-10 w-10 rounded-lg bg-accent-muted flex items-center justify-center">
<Icon className="h-5 w-5 text-accent" />
</div>
<div>
<p className="text-xs text-text-secondary/60 uppercase tracking-wider font-medium">
{info.label}
</p>
<p className="text-sm text-text-primary font-medium mt-0.5">
{info.value}
</p>
</div>
</div>
);

return info.href ? (
<a key={info.label} href={info.href} className="block">
{content}
</a>
) : (
<div key={info.label}>{content}</div>
);
})}
</motion.div>

{/* Social links */}
<motion.div variants={itemVariants}>
<p className="text-xs text-text-secondary/60 uppercase tracking-wider font-medium mb-3">
Find me on
</p>
<div className="flex flex-wrap gap-3">
{socialLinks.map((link) => {
const IconComponent = iconMap[link.icon];
return (
<a
key={link.name}
href={link.url}
target="_blank"
rel="noopener noreferrer"
aria-label={link.name}
className="h-10 w-10 rounded-lg bg-bg-card border border-border flex items-center justify-center text-text-secondary hover:text-accent hover:border-accent/30 transition-all duration-300 hover:scale-110"
>
{IconComponent ? (
<IconComponent />
) : (
<span className="text-xs font-bold">{link.name[0]}</span>
)}
</a>
);
})}
</div>
</motion.div>
</div>

{/* Right column: Contact form */}
<motion.div variants={itemVariants} className="lg:col-span-3">
<form onSubmit={handleSubmit} className="space-y-5" noValidate>
{/* Name */}
<div>
<label
htmlFor="name"
className="block text-sm font-medium text-text-secondary mb-1.5"
>
Name
</label>
<input
type="text"
id="name"
name="name"
value={formData.name}
onChange={handleChange}
required
placeholder="Your name"
className="w-full px-4 py-3 rounded-xl bg-bg-card border border-border text-text-primary placeholder:text-text-secondary/40 text-sm outline-none transition-all duration-300 focus:border-accent focus:ring-1 focus:ring-accent/30 focus:shadow-[0_0_12px_rgba(16,185,129,0.1)]"
/>
</div>

{/* Email */}
<div>
<label
htmlFor="email"
className="block text-sm font-medium text-text-secondary mb-1.5"
>
Email
</label>
<input
type="email"
id="email"
name="email"
value={formData.email}
onChange={handleChange}
required
placeholder="your@email.com"
className="w-full px-4 py-3 rounded-xl bg-bg-card border border-border text-text-primary placeholder:text-text-secondary/40 text-sm outline-none transition-all duration-300 focus:border-accent focus:ring-1 focus:ring-accent/30 focus:shadow-[0_0_12px_rgba(16,185,129,0.1)]"
/>
</div>

{/* Subject */}
<div>
<label
htmlFor="subject"
className="block text-sm font-medium text-text-secondary mb-1.5"
>
Subject
</label>
<input
type="text"
id="subject"
name="subject"
value={formData.subject}
onChange={handleChange}
required
placeholder="What's this about?"
className="w-full px-4 py-3 rounded-xl bg-bg-card border border-border text-text-primary placeholder:text-text-secondary/40 text-sm outline-none transition-all duration-300 focus:border-accent focus:ring-1 focus:ring-accent/30 focus:shadow-[0_0_12px_rgba(16,185,129,0.1)]"
/>
</div>

{/* Message */}
<div>
<label
htmlFor="message"
className="block text-sm font-medium text-text-secondary mb-1.5"
>
Message
</label>
<textarea
id="message"
name="message"
value={formData.message}
onChange={handleChange}
required
rows={5}
placeholder="Your message..."
className="w-full px-4 py-3 rounded-xl bg-bg-card border border-border text-text-primary placeholder:text-text-secondary/40 text-sm outline-none transition-all duration-300 focus:border-accent focus:ring-1 focus:ring-accent/30 focus:shadow-[0_0_12px_rgba(16,185,129,0.1)] resize-none"
/>
</div>

{/* Submit button */}
<button
type="submit"
disabled={status === 'sending'}
className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent text-white font-medium text-sm hover:bg-accent-hover transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
>
{status === 'sending' ? (
<>
<svg
className="animate-spin h-4 w-4"
viewBox="0 0 24 24"
fill="none"
>
<circle
className="opacity-25"
cx="12"
cy="12"
r="10"
stroke="currentColor"
strokeWidth="4"
/>
<path
className="opacity-75"
fill="currentColor"
d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
/>
</svg>
Sending...
</>
) : status === 'success' ? (
<>
<svg
className="h-4 w-4"
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
strokeWidth="2"
strokeLinecap="round"
strokeLinejoin="round"
>
<polyline points="20 6 9 17 4 12" />
</svg>
Sent Successfully!
</>
) : (
<>
<Send className="h-4 w-4" />
Send Message
</>
)}
</button>

{/* Error message */}
{status === 'error' && (
<p className="text-sm text-red-400 mt-2">
Something went wrong. Please try again or email me directly.
</p>
)}
</form>
</motion.div>
</motion.div>
</section>
);
}

import { ImageResponse } from 'next/og';

// Spec for crawlers
export const alt = 'Tati Baraka Shayo — IT Professional & Researcher · Nairobi, Kenya';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const runtime = 'edge';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          background:
            'linear-gradient(135deg, #0c0c0c 0%, #131313 60%, #0c0c0c 100%)',
          color: '#e8e8e8',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top rule + meta */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #333', paddingBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 14, height: 14, background: '#34d399' }} />
            <span style={{ fontSize: 18, letterSpacing: 8, textTransform: 'uppercase', color: '#999' }}>
              Portfolio · 2025
            </span>
          </div>
          <span style={{ fontSize: 18, letterSpacing: 6, textTransform: 'uppercase', color: '#999' }}>
            Nairobi · Kenya
          </span>
        </div>

        {/* Name block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 32, color: '#999', letterSpacing: 12, textTransform: 'uppercase' }}>
            Tati Baraka
          </span>
          <span
            style={{
              fontSize: 200,
              fontWeight: 900,
              lineHeight: 0.95,
              color: '#34d399',
              fontStyle: 'italic',
              letterSpacing: -8,
            }}
          >
            Shayo.
          </span>
        </div>

        {/* Bottom info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '2px solid #333', paddingTop: 22 }}>
          <span style={{ fontSize: 32, color: '#e8e8e8', fontWeight: 700 }}>
            IT Professional &amp; Researcher
          </span>
          <div style={{ display: 'flex', gap: 32, fontSize: 20, color: '#999', letterSpacing: 4, textTransform: 'uppercase' }}>
            <span>· CCNA I–III</span>
            <span>· B.Sc. IT — JKUAT</span>
            <span>· Available for work</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}

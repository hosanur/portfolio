import { useEffect, useState } from 'react';

/**
 * Subtle 3D perspective network topology & fiber-optic light trails
 * rendered behind the Hero section with lightweight scroll parallax.
 */
export function FiberBackground() {
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setOffsetY(Math.min(window.scrollY * 0.12, 90));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Ambient cyan atmospheric glow positioned softly behind the right portrait */}
      <div
        className="absolute -right-24 top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #54D6FF 0%, rgba(84,214,255,0) 70%)' }}
      />
      <div
        className="absolute -left-32 top-16 h-[340px] w-[340px] rounded-full opacity-[0.08] blur-[110px]"
        style={{ background: 'radial-gradient(circle, #54D6FF 0%, rgba(84,214,255,0) 72%)' }}
      />

      {/* 3D Isometric Network Mesh + Fiber-Optic Trails */}
      <svg
        viewBox="0 0 1440 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full object-cover opacity-55"
        style={{ transform: `translate3d(0, ${offsetY}px, 0)` }}
      >
        {/* Perspective grid horizon lines */}
        <g stroke="#242D3D" strokeOpacity="0.45" strokeWidth="1">
          <path d="M0 560 L720 420 L1440 560" />
          <path d="M0 640 L720 480 L1440 640" />
          <path d="M0 720 L720 540 L1440 720" />
          <path d="M240 760 L720 420" />
          <path d="M480 760 L720 420" />
          <path d="M720 760 L720 420" />
          <path d="M960 760 L720 420" />
          <path d="M1200 760 L720 420" />
        </g>

        {/* Subtle 3D topology node paths */}
        <g stroke="#242D3D" strokeOpacity="0.7" strokeWidth="1">
          <path d="M80 180 L290 120 L540 210 L820 145 L1120 220 L1380 130" />
          <path d="M290 120 L420 340 L720 420 L1020 330 L1120 220" />
          <path d="M540 210 L720 420" />
          <path d="M820 145 L1020 330" />
        </g>

        {/* Fiber-optic light trails */}
        <path
          d="M80 180 L290 120 L540 210 L820 145 L1120 220 L1380 130"
          stroke="#54D6FF"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="fiber-trail"
        />
        <path
          d="M290 120 L420 340 L720 420 L1020 330 L1120 220"
          stroke="#54D6FF"
          strokeWidth="1.25"
          strokeLinecap="round"
          className="fiber-trail-slow"
        />

        {/* Subtle 3D node diamonds */}
        {[
          [290, 120],
          [540, 210],
          [820, 145],
          [1120, 220],
          [420, 340],
          [720, 420],
          [1020, 330],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="3" fill="#090B0F" stroke="#54D6FF" strokeOpacity="0.55" strokeWidth="1" />
          </g>
        ))}
      </svg>

      {/* Bottom vignette fade into next section */}
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{ background: 'linear-gradient(to top, #090B0F 0%, transparent 100%)' }}
      />
    </div>
  );
}

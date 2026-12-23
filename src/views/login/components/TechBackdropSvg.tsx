import type { CSSProperties } from 'react';

interface TwinkleStar {
  x: number;
  y: number;
  size: number;
  delay: string;
  duration: string;
  tone: 'outer' | 'inner' | 'primary';
}

const TWINKLE_STARS: readonly TwinkleStar[] = [
  { x: 220, y: 270, size: 12, delay: '0s', duration: '3.2s', tone: 'outer' },
  { x: 586, y: 295, size: 15, delay: '1.1s', duration: '3.8s', tone: 'primary' },
  { x: 196, y: 558, size: 10, delay: '0.6s', duration: '2.9s', tone: 'inner' },
  { x: 604, y: 590, size: 13, delay: '1.8s', duration: '3.5s', tone: 'outer' },
  { x: 288, y: 662, size: 9, delay: '2.3s', duration: '4.1s', tone: 'primary' },
  { x: 518, y: 218, size: 8, delay: '1.5s', duration: '3.0s', tone: 'inner' },
];

function fourPointStarPath(r: number, k = 0.16): string {
  const c = +(r * k).toFixed(2);
  const rv = +r.toFixed(2);
  return `M 0 ${-rv} Q ${c} ${-c} ${rv} 0 Q ${c} ${c} 0 ${rv} Q ${-c} ${c} ${-rv} 0 Q ${-c} ${-c} 0 ${-rv} Z`;
}

function hollowStarRingPath(rOuter: number, kOuter: number, rInner: number, kInner: number): string {
  return `${fourPointStarPath(rOuter, kOuter)} ${fourPointStarPath(rInner, kInner)}`;
}

export function TechBackdropSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <style>{`
          @keyframes pig-star-twinkle {
            0%, 100% {
              opacity: 0.2;
              transform: scale(0.8);
            }
            50% {
              opacity: 0.9;
              transform: scale(1.12);
            }
          }
          @keyframes pig-star-breathe {
            0%, 100% {
              opacity: 0.86;
            }
            50% {
              opacity: 0.96;
            }
          }
          .pig-twinkle-star {
            transform-box: fill-box;
            transform-origin: center;
            animation: pig-star-twinkle var(--twinkle-duration, 3.4s) ease-in-out var(--twinkle-delay, 0s) infinite;
          }
          .pig-hero-star {
            animation: pig-star-breathe 6s ease-in-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .pig-twinkle-star,
            .pig-hero-star {
              animation: none;
            }
          }
        `}</style>

        <radialGradient id="star-ambient-glow" cx="50%" cy="48%" r="40%">
          <stop offset="0%" stopColor="#91A0B5" stopOpacity="0.08" />
          <stop offset="65%" stopColor="#C5D0DF" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#C5D0DF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 极淡中心氛围柔光 */}
      <rect width="800" height="900" fill="url(#star-ambient-glow)" />

      {/* 主体双层嵌套镂空四角星（缩放约 40%，克制留白不干扰登录焦点） */}
      <g transform="translate(400 440)" className="pig-hero-star">
        <path
          d={hollowStarRingPath(138, 0.21, 118, 0.17)}
          fillRule="evenodd"
          className="fill-[#91A0B5]/85 dark:fill-slate-400/50"
        />
        <path
          d={hollowStarRingPath(94, 0.18, 76, 0.14)}
          fillRule="evenodd"
          className="fill-[#C5D0DF]/85 dark:fill-slate-500/32"
        />
      </g>

      {/* 6 颗错落分布的闪烁小星星 */}
      {TWINKLE_STARS.map((star, idx) => {
        const fillClass =
          star.tone === 'primary'
            ? 'fill-primary/65'
            : star.tone === 'outer'
              ? 'fill-[#91A0B5]/80 dark:fill-slate-300/65'
              : 'fill-[#C5D0DF]/85 dark:fill-slate-400/50';

        return (
          <g key={idx} transform={`translate(${star.x} ${star.y})`}>
            <path
              d={fourPointStarPath(star.size, 0.14)}
              className={`pig-twinkle-star ${fillClass}`}
              style={
                {
                  '--twinkle-delay': star.delay,
                  '--twinkle-duration': star.duration,
                } as CSSProperties
              }
            />
          </g>
        );
      })}
    </svg>
  );
}

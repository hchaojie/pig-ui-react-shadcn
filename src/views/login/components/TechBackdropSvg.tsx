import type { CSSProperties } from 'react';

interface OrbitDotStar {
  /** 沿水平椭圆轨道的初始相位（0 ~ 1） */
  phase: number;
  /** 圆点核心半径 */
  radius: number;
  /** 是否带柔和外发光晕 */
  glow?: boolean;
  /** 闪烁周期与延迟 */
  twinkleSec: string;
  twinkleDelay: string;
  /** 明暗层级（全部使用 foreground 语义色，自动适配浅色/暗黑与黑白主题） */
  weight: 'bright' | 'mid' | 'soft';
}

const CX = 400;
const CY = 445;
const ORBIT_RX = 320;
const ORBIT_RY = 82;
const ORBIT_SEC = 42;

const ORBIT_DOTS: readonly OrbitDotStar[] = [
  { phase: 0.0, radius: 4.4, glow: true, twinkleSec: '3.0s', twinkleDelay: '0s', weight: 'bright' },
  { phase: 0.048, radius: 1.8, twinkleSec: '2.7s', twinkleDelay: '0.6s', weight: 'soft' },
  { phase: 0.1, radius: 3.1, glow: true, twinkleSec: '3.4s', twinkleDelay: '1.2s', weight: 'mid' },
  { phase: 0.155, radius: 4.8, glow: true, twinkleSec: '3.8s', twinkleDelay: '0.3s', weight: 'bright' },
  { phase: 0.21, radius: 1.7, twinkleSec: '2.9s', twinkleDelay: '1.8s', weight: 'soft' },
  { phase: 0.262, radius: 3.4, glow: true, twinkleSec: '3.5s', twinkleDelay: '0.9s', weight: 'mid' },
  { phase: 0.315, radius: 2.1, twinkleSec: '3.1s', twinkleDelay: '2.2s', weight: 'soft' },
  { phase: 0.368, radius: 4.1, glow: true, twinkleSec: '3.6s', twinkleDelay: '1.4s', weight: 'bright' },
  { phase: 0.422, radius: 1.9, twinkleSec: '2.8s', twinkleDelay: '0.5s', weight: 'soft' },
  { phase: 0.475, radius: 3.2, glow: true, twinkleSec: '3.3s', twinkleDelay: '2.0s', weight: 'mid' },
  { phase: 0.525, radius: 4.6, glow: true, twinkleSec: '4.0s', twinkleDelay: '0.2s', weight: 'bright' },
  { phase: 0.578, radius: 1.7, twinkleSec: '2.6s', twinkleDelay: '1.6s', weight: 'soft' },
  { phase: 0.63, radius: 2.9, glow: true, twinkleSec: '3.2s', twinkleDelay: '0.8s', weight: 'mid' },
  { phase: 0.682, radius: 4.0, glow: true, twinkleSec: '3.7s', twinkleDelay: '2.4s', weight: 'bright' },
  { phase: 0.735, radius: 2.0, twinkleSec: '3.0s', twinkleDelay: '1.1s', weight: 'soft' },
  { phase: 0.788, radius: 3.3, glow: true, twinkleSec: '3.4s', twinkleDelay: '0.4s', weight: 'mid' },
  { phase: 0.84, radius: 4.5, glow: true, twinkleSec: '3.9s', twinkleDelay: '1.9s', weight: 'bright' },
  { phase: 0.892, radius: 2.2, twinkleSec: '2.9s', twinkleDelay: '0.7s', weight: 'soft' },
  { phase: 0.942, radius: 3.0, glow: true, twinkleSec: '3.5s', twinkleDelay: '2.5s', weight: 'mid' },
  { phase: 0.976, radius: 2.3, twinkleSec: '3.1s', twinkleDelay: '1.3s', weight: 'soft' },
];

const EXACT_ORBIT_PATH = `M ${-ORBIT_RX} 0 A ${ORBIT_RX} ${ORBIT_RY} 0 1 1 ${ORBIT_RX} 0 A ${ORBIT_RX} ${ORBIT_RY} 0 1 1 ${-ORBIT_RX} 0 Z`;

function fourPointStarPath(r: number, k = 0.15): string {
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
          @keyframes stellar-dot-twinkle {
            0%, 100% {
              opacity: 0.24;
              transform: scale(0.76);
            }
            50% {
              opacity: 1;
              transform: scale(1.18);
            }
          }
          @keyframes stellar-hero-breathe {
            0%, 100% {
              opacity: 0.9;
            }
            50% {
              opacity: 1;
            }
          }
          .stellar-twinkle-dot {
            transform-box: fill-box;
            transform-origin: center;
            animation: stellar-dot-twinkle var(--twinkle-duration, 3.4s) ease-in-out var(--twinkle-delay, 0s) infinite;
          }
          .stellar-hero-star {
            animation: stellar-hero-breathe 6s ease-in-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .stellar-twinkle-dot,
            .stellar-hero-star {
              animation: none;
            }
          }
        `}</style>

        <radialGradient id="stellar-ambient-glow" cx="50%" cy="49%" r="42%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.06" />
          <stop offset="65%" stopColor="currentColor" stopOpacity="0.015" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>

        {/* 水平单圈低视角轨道近景弧线渐变 */}
        <linearGradient id="stellar-front-arc" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0.34" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.14" />
        </linearGradient>

        {/* 闪光圆点柔和外光晕 */}
        <radialGradient id="stellar-dot-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="45%" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 柔和单色氛围光（自动适配黑/白主题） */}
      <rect width="800" height="900" fill="url(#stellar-ambient-glow)" />

      {/* 1. 远景水平半环：穿过中心四角星背后，营造低视角立体纵深 */}
      <g transform={`translate(${CX} ${CY})`}>
        <path
          d={`M ${-ORBIT_RX} 0 A ${ORBIT_RX} ${ORBIT_RY} 0 0 1 ${ORBIT_RX} 0`}
          stroke="currentColor"
          strokeOpacity="0.15"
          strokeWidth="1.1"
          strokeDasharray="4 6"
        />
      </g>

      {/* 2. 中心主体：双层嵌套镂空四角星（自动适配黑白/暗黑主题） */}
      <g transform={`translate(${CX} ${CY})`} className="stellar-hero-star">
        <path
          d={hollowStarRingPath(136, 0.21, 116, 0.17)}
          fillRule="evenodd"
          className="fill-foreground/45 dark:fill-foreground/55"
        />
        <path
          d={hollowStarRingPath(92, 0.18, 74, 0.14)}
          fillRule="evenodd"
          className="fill-foreground/22 dark:fill-foreground/28"
        />
      </g>

      {/* 3. 近景水平半环 + 20 颗圆心严格贴合轨道的闪光圆点 */}
      <g transform={`translate(${CX} ${CY})`}>
        <path
          d={`M ${ORBIT_RX} 0 A ${ORBIT_RX} ${ORBIT_RY} 0 0 1 ${-ORBIT_RX} 0`}
          stroke="url(#stellar-front-arc)"
          strokeWidth="1.25"
        />

        {ORBIT_DOTS.map((star, idx) => {
          const beginSec = -(star.phase * ORBIT_SEC);
          const fillClass =
            star.weight === 'bright'
              ? 'fill-foreground/85 dark:fill-foreground/95'
              : star.weight === 'mid'
                ? 'fill-foreground/55 dark:fill-foreground/68'
                : 'fill-foreground/34 dark:fill-foreground/42';

          return (
            <g key={idx}>
              <animateMotion
                dur={`${ORBIT_SEC}s`}
                begin={`${beginSec.toFixed(2)}s`}
                repeatCount="indefinite"
                path={EXACT_ORBIT_PATH}
              />
              {/* 近大远小透视缩放 */}
              <g>
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="0.96;0.76;0.96;1.18;0.96"
                  dur={`${ORBIT_SEC}s`}
                  begin={`${beginSec.toFixed(2)}s`}
                  repeatCount="indefinite"
                />
                <g
                  className="stellar-twinkle-dot"
                  style={
                    {
                      '--twinkle-delay': star.twinkleDelay,
                      '--twinkle-duration': star.twinkleSec,
                    } as CSSProperties
                  }
                >
                  {star.glow && (
                    <circle
                      cx="0"
                      cy="0"
                      r={+(star.radius * 3.1).toFixed(2)}
                      fill="url(#stellar-dot-halo)"
                    />
                  )}
                  <circle cx="0" cy="0" r={star.radius} className={fillClass} />
                </g>
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

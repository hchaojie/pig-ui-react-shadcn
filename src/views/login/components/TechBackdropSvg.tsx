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
        {/* 主题自适应环境光晕 */}
        <radialGradient id="tech-glow-main" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="48%" stopColor="var(--primary)" stopOpacity="0.09" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="tech-glow-top" cx="18%" cy="14%" r="42%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="tech-glow-bottom" cx="84%" cy="86%" r="45%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="tech-stroke-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.75" />
          <stop offset="50%" stopColor="var(--primary)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.65" />
        </linearGradient>

        <linearGradient id="tech-plane-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.08" />
        </linearGradient>

        <linearGradient id="tech-plane-left" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.04" />
        </linearGradient>

        <linearGradient id="tech-plane-right" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.03" />
        </linearGradient>

        <linearGradient id="tech-beam" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0" />
          <stop offset="50%" stopColor="var(--primary)" stopOpacity="0.65" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>

        {/* 精密工程点阵与网格 */}
        <pattern id="tech-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path
            d="M 48 0 L 0 0 0 48"
            stroke="currentColor"
            strokeOpacity="0.065"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="1.2" fill="currentColor" fillOpacity="0.14" />
        </pattern>

        <radialGradient id="tech-grid-mask-grad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="75%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        <mask id="tech-grid-mask">
          <rect width="800" height="900" fill="url(#tech-grid-mask-grad)" />
        </mask>
      </defs>

      {/* 背景底光 */}
      <rect width="800" height="900" fill="url(#tech-glow-main)" />
      <rect width="800" height="900" fill="url(#tech-glow-top)" />
      <rect width="800" height="900" fill="url(#tech-glow-bottom)" />

      {/* 渐隐精密网格 */}
      <rect width="800" height="900" fill="url(#tech-grid)" mask="url(#tech-grid-mask)" />

      {/* 远景轨道环与刻度 */}
      <g opacity="0.85">
        <circle
          cx="400"
          cy="455"
          r="310"
          stroke="url(#tech-stroke-grad)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <circle
          cx="400"
          cy="455"
          r="242"
          stroke="var(--primary)"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <circle
          cx="400"
          cy="455"
          r="176"
          stroke="var(--primary)"
          strokeOpacity="0.28"
          strokeWidth="1.25"
          strokeDasharray="18 10"
        />
        {/* 透视椭圆轨道 */}
        <ellipse
          cx="400"
          cy="455"
          rx="320"
          ry="118"
          transform="rotate(-24 400 455)"
          stroke="var(--primary)"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
        <ellipse
          cx="400"
          cy="455"
          rx="290"
          ry="102"
          transform="rotate(28 400 455)"
          stroke="var(--primary)"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
      </g>

      {/* 光纤拓扑连线 */}
      <g stroke="var(--primary)" strokeLinecap="round">
        <path
          d="M115 245 C 215 245, 255 345, 325 405"
          strokeOpacity="0.32"
          strokeWidth="1.3"
        />
        <path
          d="M685 265 C 585 275, 540 350, 475 405"
          strokeOpacity="0.32"
          strokeWidth="1.3"
        />
        <path
          d="M135 670 C 235 645, 270 555, 330 505"
          strokeOpacity="0.28"
          strokeWidth="1.3"
        />
        <path
          d="M665 655 C 570 630, 530 555, 470 505"
          strokeOpacity="0.28"
          strokeWidth="1.3"
        />
        <line x1="160" y1="455" x2="640" y2="455" stroke="url(#tech-beam)" strokeWidth="1" />
        <line
          x1="400"
          y1="155"
          x2="400"
          y2="755"
          stroke="var(--primary)"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="3 7"
        />
      </g>

      {/* 核心等轴测多层微架构矩阵 */}
      <g transform="translate(400 455)">
        {/* 底层悬浮基座 */}
        <polygon
          points="0,42 132,114 0,186 -132,114"
          fill="url(#tech-plane-top)"
          fillOpacity="0.55"
          stroke="var(--primary)"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <polygon
          points="0,12 104,68 0,124 -104,68"
          fill="var(--background)"
          fillOpacity="0.55"
          stroke="var(--primary)"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />

        {/* 中心主立方体（三面玻璃拟态） */}
        <polygon
          points="0,-108 94,-54 0,0 -94,-54"
          fill="url(#tech-plane-top)"
          stroke="var(--primary)"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <polygon
          points="-94,-54 0,0 0,98 -94,44"
          fill="url(#tech-plane-left)"
          stroke="var(--primary)"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        <polygon
          points="94,-54 0,0 0,98 94,44"
          fill="url(#tech-plane-right)"
          stroke="var(--primary)"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />

        {/* 内部悬浮核心棱镜 */}
        <polygon
          points="0,-64 46,-38 0,-12 -46,-38"
          fill="var(--primary)"
          fillOpacity="0.28"
          stroke="var(--primary)"
          strokeOpacity="0.85"
          strokeWidth="1.4"
        />
        <polygon
          points="-46,-38 0,-12 0,38 -46,12"
          fill="var(--primary)"
          fillOpacity="0.18"
          stroke="var(--primary)"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <polygon
          points="46,-38 0,-12 0,38 46,12"
          fill="var(--primary)"
          fillOpacity="0.12"
          stroke="var(--primary)"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />

        {/* 中心能量脉冲点 */}
        <circle cx="0" cy="-12" r="20" fill="var(--primary)" fillOpacity="0.14" />
        <circle cx="0" cy="-12" r="7" fill="var(--primary)" />
        <circle cx="0" cy="-12" r="3" fill="#ffffff" />

        {/* 顶部悬浮芯片层 */}
        <polygon
          points="0,-152 62,-118 0,-84 -62,-118"
          fill="var(--background)"
          fillOpacity="0.65"
          stroke="var(--primary)"
          strokeOpacity="0.65"
          strokeWidth="1.3"
        />
        <line
          x1="0"
          y1="-152"
          x2="0"
          y2="-108"
          stroke="var(--primary)"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      </g>

      {/* 四个悬浮卫星科技节点卡片 */}
      {[
        { x: 115, y: 245 },
        { x: 685, y: 265 },
        { x: 135, y: 670 },
        { x: 665, y: 655 },
      ].map((pt, idx) => (
        <g key={idx} transform={`translate(${pt.x} ${pt.y})`}>
          <rect
            x="-22"
            y="-22"
            width="44"
            height="44"
            rx="12"
            fill="var(--card)"
            fillOpacity="0.72"
            stroke="var(--primary)"
            strokeOpacity="0.38"
            strokeWidth="1.2"
          />
          <rect
            x="-10"
            y="-10"
            width="20"
            height="20"
            rx="5"
            fill="var(--primary)"
            fillOpacity="0.18"
          />
          <circle cx="0" cy="0" r="3.5" fill="var(--primary)" />
        </g>
      ))}

      {/* 轨道光点 */}
      <circle cx="225" cy="348" r="4" fill="var(--primary)" fillOpacity="0.85" />
      <circle cx="585" cy="368" r="3.5" fill="var(--primary)" fillOpacity="0.7" />
      <circle cx="272" cy="596" r="3" fill="var(--primary)" fillOpacity="0.65" />
      <circle cx="560" cy="560" r="4.5" fill="var(--primary)" fillOpacity="0.8" />
      <circle cx="400" cy="145" r="3.5" fill="var(--primary)" fillOpacity="0.75" />
      <circle cx="400" cy="765" r="3.5" fill="var(--primary)" fillOpacity="0.6" />

      {/* 精密十字准星点缀 */}
      {[
        { x: 180, y: 170 },
        { x: 630, y: 175 },
        { x: 175, y: 760 },
        { x: 635, y: 745 },
      ].map((mark, idx) => (
        <g
          key={idx}
          transform={`translate(${mark.x} ${mark.y})`}
          stroke="var(--primary)"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        >
          <line x1="-6" y1="0" x2="6" y2="0" />
          <line x1="0" y1="-6" x2="0" y2="6" />
        </g>
      ))}
    </svg>
  );
}

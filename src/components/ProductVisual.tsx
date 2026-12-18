import { useState } from 'react';
import type { SvgMotifType } from '../types.ts';

interface ProductVisualProps {
  imageUrl?: string;
  svgMotif?: SvgMotifType;
  name: string;
  category: string;
  className?: string;
}

function JewelryMotifSvg({ motif }: { motif: SvgMotifType }) {
  const goldGradId = `gold-${motif}`;
  const rubyColor = '#8B1528';
  const emeraldColor = '#1B5E3A';
  const pearlColor = '#FCF9F2';

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full object-contain p-4"
      role="img"
      aria-label={motif}
    >
      <defs>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6C267" />
          <stop offset="45%" stopColor="#C4912C" />
          <stop offset="100%" stopColor="#8E6315" />
        </linearGradient>
        <radialGradient id={`glow-${motif}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#EFE6D5" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#glow-${motif})`} />

      {(motif === 'manga-mala' || motif === 'grand-haram' || motif === 'kanthi-necklace' || motif === 'palakka-mala') && (
        <g>
          <path
            d="M 85 52 C 95 215, 305 215, 315 52"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth={motif === 'grand-haram' ? 14 : 9}
            strokeLinecap="round"
          />
          <path
            d="M 105 62 C 115 190, 285 190, 295 62"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="3"
            strokeDasharray="4 6"
          />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
            const angle = (i * 15 * Math.PI) / 180;
            const cx = 200 + Math.sin(angle) * 112;
            const cy = 96 + Math.cos(angle) * 86;
            const stone = motif === 'palakka-mala' ? emeraldColor : rubyColor;
            return (
              <g key={i} transform={`translate(${cx}, ${cy}) rotate(${-i * 14})`}>
                <path
                  d="M 0 -14 C 10 -6, 9 10, 0 15 C -9 10, -10 -6, 0 -14 Z"
                  fill={`url(#${goldGradId})`}
                  stroke="#704B0A"
                  strokeWidth="0.8"
                />
                <ellipse cx="0" cy="2" rx="4.2" ry="6.5" fill={stone} />
                <circle cx="0" cy="18" r="2.6" fill={pearlColor} stroke="#C7B69B" strokeWidth="0.5" />
              </g>
            );
          })}
          <g transform="translate(200, 208)">
            <circle cx="0" cy="0" r="24" fill={`url(#${goldGradId})`} stroke="#704B0A" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="16" fill="none" stroke="#FFF4D2" strokeWidth="1" />
            <circle cx="0" cy="0" r="7" fill={motif === 'palakka-mala' ? emeraldColor : rubyColor} />
            <circle cx="-12" cy="26" r="3" fill={pearlColor} />
            <circle cx="0" cy="30" r="3.5" fill={pearlColor} />
            <circle cx="12" cy="26" r="3" fill={pearlColor} />
          </g>
        </g>
      )}

      {(motif === 'temple-choker' || motif === 'kemp-addigai') && (
        <g>
          <path
            d="M 76 110 Q 200 185 324 110"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="28"
            strokeLinecap="round"
          />
          <path
            d="M 88 112 Q 200 180 312 112"
            fill="none"
            stroke="#FFF4D6"
            strokeWidth="1.2"
            strokeDasharray="3 5"
          />
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
            const x = 200 + i * 33;
            const y = 146 - Math.abs(i) * Math.abs(i) * 3.4;
            return (
              <g key={i} transform={`translate(${x}, ${y})`}>
                <circle r={i === 0 ? 18 : 11} fill={`url(#${goldGradId})`} stroke="#6B4709" strokeWidth="1" />
                <circle r={i === 0 ? 7 : 4.5} fill={i % 2 === 0 ? rubyColor : emeraldColor} />
                <circle cx="0" cy={i === 0 ? 24 : 17} r="3" fill={pearlColor} stroke="#C7B69B" strokeWidth="0.6" />
              </g>
            );
          })}
        </g>
      )}

      {motif === 'gold-bangles' && (
        <g>
          <g transform="translate(155, 152) rotate(-14)">
            <ellipse cx="0" cy="0" rx="68" ry="52" fill="none" stroke={`url(#${goldGradId})`} strokeWidth="22" />
            <ellipse cx="0" cy="0" rx="68" ry="52" fill="none" stroke="#FFF1C9" strokeWidth="1.5" strokeDasharray="6 8" />
            {[-40, 0, 40].map((x) => (
              <circle key={x} cx={x} cy={52 - Math.abs(x) * 0.25} r="5" fill={rubyColor} />
            ))}
          </g>
          <g transform="translate(245, 148) rotate(12)">
            <ellipse cx="0" cy="0" rx="68" ry="52" fill="none" stroke={`url(#${goldGradId})`} strokeWidth="22" />
            <ellipse cx="0" cy="0" rx="68" ry="52" fill="none" stroke="#7A520E" strokeWidth="1" strokeDasharray="4 6" />
            {[-40, 0, 40].map((x) => (
              <circle key={x} cx={x} cy={52 - Math.abs(x) * 0.25} r="5" fill={emeraldColor} />
            ))}
          </g>
        </g>
      )}

      {motif === 'chandbali' && (
        <g>
          {[140, 260].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 140)`}>
              <circle cx="0" cy="-65" r="14" fill={`url(#${goldGradId})`} stroke="#704B0A" strokeWidth="1" />
              <circle cx="0" cy="-65" r="6" fill={rubyColor} />
              <path
                d="M -38 -15 A 42 42 0 1 0 38 -15 A 28 32 0 1 1 -38 -15 Z"
                fill={`url(#${goldGradId})`}
                stroke="#704B0A"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="0" r="11" fill={`url(#${goldGradId})`} />
              <circle cx="0" cy="0" r="5" fill={emeraldColor} />
              {[-24, -12, 0, 12, 24].map((dx) => (
                <g key={dx}>
                  <line x1={dx} y1="36" x2={dx} y2="54" stroke="#B68728" strokeWidth="1.2" />
                  <circle cx={dx} cy="57" r="4" fill={pearlColor} stroke="#C7B69B" strokeWidth="0.6" />
                </g>
              ))}
            </g>
          ))}
        </g>
      )}

      {motif === 'vaddanam-belt' && (
        <g transform="translate(200, 152)">
          <path
            d="M -145 -20 Q 0 35 145 -20 L 145 16 Q 0 65 -145 16 Z"
            fill={`url(#${goldGradId})`}
            stroke="#6B4709"
            strokeWidth="1.4"
          />
          <circle cx="0" cy="18" r="24" fill={`url(#${goldGradId})`} stroke="#6B4709" strokeWidth="1.2" />
          <circle cx="0" cy="18" r="10" fill={rubyColor} />
          {[-95, -52, 52, 95].map((x) => (
            <circle key={x} cx={x} cy={12 - Math.abs(x) * 0.08} r="7" fill={emeraldColor} />
          ))}
          {[-60, -30, 0, 30, 60].map((x) => (
            <circle key={x} cx={x} cy="48" r="3.6" fill={pearlColor} stroke="#C7B69B" strokeWidth="0.6" />
          ))}
        </g>
      )}

      {(motif === 'netti-chutti' || motif === 'maang-tikka') && (
        <g transform="translate(200, 150)">
          <line x1="0" y1="-102" x2="0" y2="18" stroke={`url(#${goldGradId})`} strokeWidth="5" />
          {motif === 'netti-chutti' && (
            <>
              <path d="M 0 -92 Q -68 -55 -125 -15" fill="none" stroke={`url(#${goldGradId})`} strokeWidth="4" />
              <path d="M 0 -92 Q 68 -55 125 -15" fill="none" stroke={`url(#${goldGradId})`} strokeWidth="4" />
              {[-90, -55, 55, 90].map((x) => (
                <circle key={x} cx={x} cy={-50 + Math.abs(x) * 0.28} r="4.5" fill={pearlColor} stroke="#C7B69B" strokeWidth="0.6" />
              ))}
            </>
          )}
          <circle cx="0" cy="36" r="28" fill={`url(#${goldGradId})`} stroke="#6B4709" strokeWidth="1.2" />
          <circle cx="0" cy="36" r="18" fill="none" stroke="#FFF4D6" strokeWidth="1" strokeDasharray="3 4" />
          <circle cx="0" cy="36" r="9" fill={rubyColor} />
          {[-14, 0, 14].map((dx) => (
            <circle key={dx} cx={dx} cy={dx === 0 ? 74 : 68} r="4" fill={pearlColor} stroke="#C7B69B" strokeWidth="0.6" />
          ))}
        </g>
      )}
    </svg>
  );
}

export function ProductVisual({
  imageUrl,
  svgMotif = 'temple-choker',
  name,
  category,
  className = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative w-full h-full bg-[#F3EDE2] overflow-hidden ${className}`}>
        <img
          src={imageUrl}
          alt={`${name} — ${category}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-[#F3EDE2] overflow-hidden flex items-center justify-center ${className}`}>
      <JewelryMotifSvg motif={svgMotif} />
    </div>
  );
}

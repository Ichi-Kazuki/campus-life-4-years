import { createContext, useContext, useId } from 'react';
import { motion } from 'motion/react';
import type { SceneKind } from '../../types/content';
import type { Season } from './season';

const SKY: Record<Season | 'night', [string, string]> = {
  spring: ['#CFE3F2', '#FBE7EC'],
  summer: ['#9FD0EE', '#E6F5FB'],
  fall: ['#F3D3A2', '#FBEBD5'],
  winter: ['#C7D4E2', '#EEF2F6'],
  night: ['#18233F', '#34446E'],
};

const LEAF: Record<Season, string> = {
  spring: '#E9B7C1',
  summer: '#7DAE78',
  fall: '#E3A92B',
  winter: '#C9D3D6',
};
const GROUND: Record<Season, string> = {
  spring: '#BFD7B5',
  summer: '#A9CC98',
  fall: '#D9C08E',
  winter: '#E4E9EC',
};

/** id of this scene's sky gradient (unique per rendered scene). */
const SkyId = createContext('scene-sky');

const INK = '#1C2B3A';
const INK2 = '#2B3E51';
const WARM = '#F6D58A';

function Tree({ x, y, s = 1, season }: { x: number; y: number; s?: number; season: Season }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-2.5" y="-4" width="5" height="30" rx="2" fill={INK2} />
      {season === 'winter' ? (
        <path d="M0 -2L-11 -20M0 -8L10 -26M0 -14L-3 -32" stroke={INK2} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      ) : (
        <g fill={LEAF[season]}>
          <circle cx="0" cy="-16" r="15" />
          <circle cx="-11" cy="-6" r="10" />
          <circle cx="11" cy="-7" r="11" />
        </g>
      )}
    </g>
  );
}

function Window({ x, y, w, h, season }: { x: number; y: number; w: number; h: number; season: Season | 'night' }) {
  const sky = useContext(SkyId);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={`url(#${sky})`} stroke={INK} strokeWidth="3" />
      <path d={`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`} stroke={INK} strokeWidth="2" />
      {season === 'night' && <circle cx={x + w * 0.72} cy={y + h * 0.28} r="5" fill="#F4EBC8" />}
    </g>
  );
}

function Stars() {
  const pts = [
    [40, 18],
    [96, 34],
    [150, 14],
    [212, 40],
    [268, 20],
    [330, 30],
    [388, 12],
    [446, 36],
    [520, 22],
    [570, 44],
  ];
  return (
    <g fill="#F4EBC8">
      {pts.map(([x, y], i) => (
        <motion.circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 1.6 : 1.1}
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 2.4 + (i % 4) * 0.6,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        />
      ))}
    </g>
  );
}

function Campus({ season }: { season: Season }) {
  return (
    <g>
      <rect y="104" width="600" height="36" fill={GROUND[season]} />
      <g fill={INK}>
        <rect x="200" y="54" width="200" height="54" />
        <path d="M190 56L300 26L410 56z" />
        <rect x="286" y="8" width="28" height="48" />
        <path d="M282 10L300 -4L318 10z" />
      </g>
      <circle cx="300" cy="24" r="7" fill={WARM} />
      <g fill={INK2}>
        {[214, 240, 266, 320, 346, 372].map((x) => (
          <rect key={x} x={x} y="62" width="12" height="40" rx="2" />
        ))}
      </g>
      <rect x="287" y="74" width="26" height="34" rx="12" fill={WARM} opacity="0.8" />
      <Tree x={110} y={102} s={1.15} season={season} />
      <Tree x={160} y={106} s={0.85} season={season} />
      <Tree x={460} y={104} s={1.05} season={season} />
      <Tree x={520} y={108} s={0.8} season={season} />
    </g>
  );
}

function Classroom({ season }: { season: Season }) {
  return (
    <g>
      <rect width="600" height="140" fill="#EFE7DA" />
      <rect x="40" y="18" width="300" height="70" rx="4" fill="#2F5446" stroke="#8A6A4A" strokeWidth="5" />
      <path d="M62 40h90M62 54h140M62 68h70" stroke="#E9F0EA" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
      <path d="M220 44l20 20M240 44l-20 20" stroke="#F3D7A0" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
      <Window x={392} y={16} w={170} h={74} season={season} />
      <rect y="104" width="600" height="36" fill="#C9AE8A" />
      <g fill="#8A6A4A">
        {[60, 190, 320, 450].map((x) => (
          <g key={x}>
            <rect x={x} y="96" width="96" height="10" rx="2" />
            <rect x={x + 8} y="106" width="6" height="26" />
            <rect x={x + 82} y="106" width="6" height="26" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Cafeteria({ season }: { season: Season }) {
  return (
    <g>
      <rect width="600" height="140" fill="#F3E6D3" />
      <Window x={40} y={14} w={150} h={70} season={season} />
      <Window x={410} y={14} w={150} h={70} season={season} />
      {[250, 300, 350].map((x) => (
        <g key={x}>
          <path d={`M${x} 0V22`} stroke={INK2} strokeWidth="1.5" />
          <path d={`M${x - 12} 34a12 12 0 0 1 24 0z`} fill="#E07A3F" />
          <ellipse cx={x} cy="36" rx="9" ry="3" fill={WARM} opacity="0.7" />
        </g>
      ))}
      <rect y="104" width="600" height="36" fill="#D8B98E" />
      <rect x="70" y="94" width="460" height="10" rx="3" fill="#8A6A4A" />
      <rect x="90" y="104" width="8" height="30" fill="#8A6A4A" />
      <rect x="502" y="104" width="8" height="30" fill="#8A6A4A" />
      {[140, 250, 360, 450].map((x, i) => (
        <g key={x}>
          <rect x={x} y="86" width="46" height="8" rx="2" fill={i % 2 ? '#A7C7D8' : '#E9B7C1'} />
          <ellipse cx={x + 16} cy="84" rx="9" ry="4" fill="#FFFFFF" />
          <circle cx={x + 16} cy="82" r="4" fill={i % 2 ? '#E3A92B' : '#C0533A'} />
        </g>
      ))}
    </g>
  );
}

function Room({ season, night }: { season: Season; night: boolean }) {
  return (
    <g>
      <rect width="600" height="140" fill={night ? '#3A3550' : '#EDE3EE'} />
      <Window x={70} y={16} w={130} h={76} season={night ? 'night' : season} />
      <path d="M58 12h154" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M62 14c8 30 4 60 -4 82h20c-6-26-6-56 4-82z" fill="#C0533A" opacity="0.85" />
      <path d="M208 14c-8 30-4 60 4 82h-20c6-26 6-56-4-82z" fill="#C0533A" opacity="0.85" />
      <rect y="108" width="600" height="32" fill={night ? '#2A2638' : '#CDB89A'} />
      <rect x="300" y="84" width="150" height="8" rx="2" fill="#8A6A4A" />
      <rect x="312" y="92" width="6" height="40" fill="#8A6A4A" />
      <rect x="432" y="92" width="6" height="40" fill="#8A6A4A" />
      <rect x="350" y="64" width="44" height="20" rx="2" fill={INK2} />
      <rect x="354" y="67" width="36" height="14" rx="1" fill={night ? '#9CC2E8' : '#DDE9F3'} />
      <path d="M418 84V60l14-10" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M424 46l16-6 4 12z" fill="#E3A92B" />
      {night && <ellipse cx="420" cy="80" rx="40" ry="10" fill={WARM} opacity="0.25" />}
      <rect x="480" y="96" width="110" height="18" rx="6" fill="#A7C7D8" />
      <rect x="480" y="86" width="34" height="14" rx="6" fill="#FFFFFF" />
    </g>
  );
}

function City({ season }: { season: Season }) {
  const blocks = [
    [20, 40, 70],
    [96, 18, 60],
    [162, 50, 80],
    [248, 10, 56],
    [310, 34, 70],
    [386, 22, 64],
    [456, 46, 60],
    [522, 14, 70],
  ];
  return (
    <g>
      <rect y="110" width="600" height="30" fill={GROUND[season]} />
      {blocks.map(([x, y, w], i) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={112 - y} fill={i % 2 ? INK : INK2} />
          {Array.from({ length: Math.floor((100 - y) / 16) }, (_, r) =>
            Array.from({ length: Math.floor(w / 18) }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 6 + c * 18}
                y={y + 8 + r * 16}
                width="8"
                height="7"
                fill={(r + c + i) % 3 === 0 ? WARM : '#3E5670'}
                opacity="0.9"
              />
            )),
          )}
        </g>
      ))}
    </g>
  );
}

function NightPark() {
  return (
    <g>
      <circle cx="470" cy="34" r="16" fill="#F4EBC8" />
      <rect y="108" width="600" height="32" fill="#22304F" />
      <g fill="#0F182C">
        <circle cx="80" cy="84" r="34" />
        <circle cx="130" cy="92" r="26" />
        <rect x="76" y="96" width="8" height="20" />
        <circle cx="560" cy="88" r="30" />
      </g>
      <path d="M330 116V44" stroke="#0F182C" strokeWidth="5" />
      <path d="M318 44h24" stroke="#0F182C" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="330" cy="54" rx="42" ry="18" fill={WARM} opacity="0.18" />
      <circle cx="330" cy="49" r="5" fill={WARM} />
      <g fill="#0F182C">
        <rect x="216" y="94" width="92" height="6" rx="2" />
        <rect x="216" y="80" width="92" height="5" rx="2" />
        <rect x="224" y="100" width="5" height="14" />
        <rect x="296" y="100" width="5" height="14" />
      </g>
    </g>
  );
}

function Station({ sign }: { sign: string }) {
  return (
    <g>
      <path d="M0 10h600v10H0z" fill={INK} />
      {[60, 220, 380, 540].map((x) => (
        <rect key={x} x={x} y="20" width="8" height="78" fill={INK2} />
      ))}
      <rect x="20" y="58" width="560" height="40" rx="18" fill="#F6F7F8" stroke="#C9D3D6" strokeWidth="2" />
      <rect x="20" y="80" width="560" height="5" fill="#3A6EA5" />
      {[80, 150, 220, 290, 360, 430, 500].map((x) => (
        <rect key={x} x={x} y="64" width="40" height="12" rx="3" fill="#9CB6CF" />
      ))}
      <rect y="98" width="600" height="42" fill="#B9B3A8" />
      <path d="M0 104h600" stroke="#E9C46A" strokeWidth="4" strokeDasharray="14 10" />
      <rect x="250" y="26" width="100" height="20" rx="3" fill="#1C3A2A" />
      <text x="300" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E9F0EA">
        {sign}
      </text>
    </g>
  );
}

function Abroad({ season }: { season: Season }) {
  return (
    <g>
      <rect y="106" width="600" height="34" fill={GROUND[season]} />
      <g fill="#7A4A3A">
        <rect x="150" y="40" width="300" height="70" />
        <path d="M140 42L300 14L460 42z" />
      </g>
      <g fill="#F3E6D3">
        {[170, 222, 274, 326, 378].map((x) => (
          <path key={x} d={`M${x} 106v-30a13 13 0 0 1 26 0v30z`} />
        ))}
      </g>
      <rect x="292" y="0" width="16" height="16" fill="#7A4A3A" />
      <circle cx="300" cy="30" r="8" fill="#F3E6D3" stroke={INK} strokeWidth="1.5" />
      <Tree x={90} y={104} s={1.1} season={season} />
      <Tree x={520} y={104} s={1.0} season={season} />
    </g>
  );
}

/** The illustrated strip at the top of an event. */
export function EventScene({ scene, season, night, sign }: { scene: SceneKind; season: Season; night?: boolean; sign?: string }) {
  const isNight = night || scene === 'night';
  const sky = SKY[isNight ? 'night' : season];
  const id = `sky${useId().replace(/:/g, '')}`;
  const outdoor = scene === 'campus' || scene === 'city' || scene === 'night' || scene === 'abroad' || scene === 'station';
  return (
    <svg viewBox="0 0 600 140" preserveAspectRatio="xMidYMid slice" className="block h-[112px] w-full sm:h-[128px]" aria-hidden>
      <SkyId.Provider value={id}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky[0]} />
            <stop offset="1" stopColor={sky[1]} />
          </linearGradient>
        </defs>
        {outdoor && <rect width="600" height="140" fill={`url(#${id})`} />}
        {outdoor && isNight && <Stars />}
        {scene === 'campus' && <Campus season={season} />}
        {scene === 'classroom' && <Classroom season={season} />}
        {scene === 'cafeteria' && <Cafeteria season={season} />}
        {scene === 'room' && <Room season={season} night={!!night} />}
        {scene === 'city' && <City season={season} />}
        {scene === 'night' && <NightPark />}
        {scene === 'station' && <Station sign={sign ?? '2番線'} />}
        {scene === 'abroad' && <Abroad season={season} />}
      </SkyId.Provider>
    </svg>
  );
}

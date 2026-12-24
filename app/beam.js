// Beam, the lighthouse. Drawn in media/mascot.svg. It does what the check does:
// idle: light on the rock. reading: the light sweeps. lit: the light leaves the
// drawing and falls on the missing row. clear: the lamp is off.
export default function Beam({ mood = 'idle' }) {
  return (
    <svg className={`beam ${mood}`} viewBox="0 0 240 240" role="img" aria-label="Beam, a lighthouse">
      {(mood === 'idle' || mood === 'reading') && (
        <g className="limb"><path d="M130 69 L240 160 L186 198 Z" fill="#F0BE4A" opacity="0.85" /></g>
      )}
      <path d="M192 216 L204 178 L224 172 L236 216 Z" fill="#2C4E47" stroke="#F2EEE2" strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 216 Q74 186 120 186 Q166 186 178 216 Z" fill="#2C4E47" stroke="#F2EEE2" strokeWidth="4" strokeLinejoin="round" />
      <path d="M96 190 L104 92 H136 L144 190 Z" fill="#F2EEE2" />
      <path d="M100.1 140 H139.9 L141.4 158 H98.6 Z" fill="#9FB0A6" />
      <rect x="114" y="168" width="12" height="22" rx="6" fill="#1E3833" />
      <rect x="94" y="84" width="52" height="10" rx="3" fill="#9FB0A6" />
      <rect x="104" y="54" width="32" height="30" rx="3" fill="#2C4E47" stroke="#F2EEE2" strokeWidth="4" />
      <circle cx="120" cy="69" r="8" fill={mood === 'clear' ? '#9FB0A6' : '#F0BE4A'} />
      <path d="M96 54 L120 32 L144 54 Z" fill="#F2EEE2" />
      <circle cx="120" cy="29" r="4" fill="#F2EEE2" />
      <g>
        <circle cx="112" cy="110" r="5.5" fill="#1E3833" /><circle cx="128" cy="110" r="5.5" fill="#1E3833" />
        <circle cx="113.8" cy="109" r="1.6" fill="#F2EEE2" /><circle cx="129.8" cy="109" r="1.6" fill="#F2EEE2" />
      </g>
      <path d={mood === 'clear' ? 'M111 121 Q120 131 129 121' : 'M114 123 Q120 128 126 123'} fill="none" stroke="#1E3833" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 226 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#9FB0A6" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

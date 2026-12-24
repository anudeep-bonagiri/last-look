// Beam, the lighthouse. First drawn in media/mascot.svg. Here Beam is the
// building the visitor stands in front of: a roof, a lantern room with the
// lamp, and a face on the tower under it. The page moves the eyes by setting
// --ex and --ey on the scene. Beam never moves for decoration.

export function Roof() {
  return (
    <svg className="roof" viewBox="0 0 120 44" aria-hidden="true">
      <circle cx="60" cy="6" r="5" />
      <path d="M60 8 L116 44 H4 Z" />
    </svg>
  );
}

// The lantern room. The lamp sits in the middle with a bullseye lens round it.
export function Room({ lampRef }) {
  return (
    <div className="room" aria-hidden="true">
      <i className="bar" /><i className="bar" />
      <span className="lamp" ref={lampRef}><i /></span>
    </div>
  );
}

const MOUTH = {
  smile: 'M-7 0 Q0 7 7 0',
  flat: 'M-6 2 H6',
  rest: 'M-5 1 Q0 4 5 1',
  shut: 'M-8 0 Q0 9 8 0',
};

export function Face({ mood = 'rest' }) {
  return (
    <svg className={`face ${mood}`} viewBox="-30 -14 60 34" role="img" aria-label="Beam, the lighthouse">
      <g className="eyes">
        <g className="eye one"><circle cx="-10" cy="0" r="5.6" /><circle className="glint" cx="-8.2" cy="-1.6" r="1.7" /></g>
        <g className="eye two"><circle cx="10" cy="0" r="5.6" /><circle className="glint" cx="11.8" cy="-1.6" r="1.7" /></g>
      </g>
      <path className="mouth" transform="translate(0 11)" d={MOUTH[mood] || MOUTH.rest} />
    </svg>
  );
}

// The fog signal horn on the tower. It is the sound switch.
export function Horn({ on }) {
  return (
    <svg viewBox="0 0 28 22" aria-hidden="true">
      <path d="M3 8 H9 L18 2 V20 L9 14 H3 Z" />
      {on
        ? <path className="wave" d="M21.5 6 Q25 11 21.5 16 M24.5 3 Q30 11 24.5 19" />
        : <path className="wave" d="M21 7 L27 15 M27 7 L21 15" />}
    </svg>
  );
}

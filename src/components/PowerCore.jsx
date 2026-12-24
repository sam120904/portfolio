// A single mechanical assembly with separate paint servers for the startup and hero views.
export default function PowerCore({ prefix = "hero" }) {
  const id = (name) => `${prefix}-${name}`;
  const paint = (name) => `url(#${id(name)})`;

  return (
    <svg className="power-core" viewBox="-300 -300 600 600" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("steel")} x2=".65" y2="1">
          <stop stopColor="#f5fcff" /><stop offset=".22" stopColor="#778896" />
          <stop offset=".4" stopColor="#e1e7ec" /><stop offset=".48" stopColor="#414c55" />
          <stop offset=".76" stopColor="#17212c" /><stop offset="1" stopColor="#94a7b6" />
        </linearGradient>
        <linearGradient id={id("shell")} x2=".8" y2="1">
          <stop stopColor="var(--alloy-glint)" /><stop offset=".16" stopColor="var(--alloy)" />
          <stop offset=".38" stopColor="var(--alloy-shadow)" /><stop offset=".6" stopColor="var(--alloy)" />
          <stop offset=".82" stopColor="var(--alloy-glint)" /><stop offset="1" stopColor="var(--alloy-shadow)" />
        </linearGradient>
        <linearGradient id={id("trim")}>
          <stop stopColor="#5d3919" /><stop offset=".19" stopColor="var(--trim)" />
          <stop offset=".36" stopColor="#fff3c4" /><stop offset=".5" stopColor="var(--trim)" />
          <stop offset=".8" stopColor="#87551b" /><stop offset="1" stopColor="#ffda7b" />
        </linearGradient>
        <radialGradient id={id("lens")}>
          <stop stopColor="white" /><stop offset=".47" stopColor="#f6ffff" />
          <stop offset=".72" stopColor="#6df5ff" /><stop offset=".94" stopColor="#00bdeb" />
          <stop offset="1" stopColor="#045774" />
        </radialGradient>
        <radialGradient id={id("bloom")}>
          <stop stopColor="#dbffff" /><stop offset=".35" stopColor="#4cefff" stopOpacity=".65" />
          <stop offset=".73" stopColor="var(--energy)" stopOpacity=".18" />
          <stop offset="1" stopColor="var(--energy)" stopOpacity="0" />
        </radialGradient>
        <g id={id("plate")}>
          <path d="M-69 -170 Q0 -197 69 -170 L58 -146 45 -135 Q0 -150 -45 -135 L-58 -146Z" fill={paint("shell")} stroke="#0a141f" strokeWidth="2" />
          <path d="M-66 -169 Q0 -194 66 -169 M-44 -137 Q0 -151 44 -137" fill="none" stroke="white" strokeOpacity=".55" />
          <path d="M-33 -169 Q0 -176 33 -169 L27 -157 Q0 -162 -27 -157Z" fill="#091521" stroke="#0008" />
          <path d="M-26 -165 Q0 -170 26 -165" fill="none" stroke="var(--energy)" strokeWidth="3" strokeDasharray="3 2" />
          {[-48, 48].map(x => (
            <g key={x} transform={`translate(${x} -159)`}>
              <circle r="7" fill="#0e1418" /><circle r="5" fill={paint("steel")} />
              <path d="M-3 0 -1 -2H1L3 0 1 2H-1Z" fill="#1c252e" />
            </g>
          ))}
        </g>
        <g id={id("coil")}>
          <path d="M-15 -132 H15 L11 -84 H-11Z" fill={paint("trim")} stroke="#081321" strokeWidth="3" />
          <path d="M-13 -126H13 M-13 -120H13 M-12 -114H12 M-12 -108H12 M-11 -102H11 M-11 -96H11 M-10 -90H10" stroke="#2c1814" strokeWidth="2" />
          <path d="M-5 -129 -3 -87" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
        </g>
      </defs>
      <g className="core-hud" fill="none" stroke="currentColor">
        <circle r="250" opacity=".32" strokeDasharray="1 5.545" strokeWidth="8" />
        <circle r="241" opacity=".5" strokeDasharray="96 30.19" />
        <circle r="226" opacity=".5" />
        <circle className="core-sweep" r="233" stroke="var(--energy)" strokeWidth="3" strokeDasharray="96 12 26 10 4 218" />
        <path d="M-280 0H-208 M208 0H280 M0 -270V-209 M0 209V270" />
        <path d="M-272 0H-261 M261 0H272 M0 -270V-259 M0 259V270" strokeWidth="5" stroke="var(--signal)" />
      </g>
      <g className="core-housing">
        <circle r="202" fill="#0c141b" stroke={paint("steel")} strokeWidth="8" />
        <circle r="194" fill={paint("shell")} stroke="#050e17" strokeWidth="2" />
        <circle r="189" fill="#0c1218" stroke={paint("trim")} strokeWidth="3" />
        <circle r="181" fill="none" stroke="#8394a3" strokeDasharray="1 3" strokeWidth="18" />
        {Array.from({ length: 8 }, (_, i) => <use key={i} href={`#${id("plate")}`} transform={`rotate(${45 * i})`} />)}
        <circle r="139" fill="#071520" stroke={paint("steel")} strokeWidth="6" />
        <circle r="132" fill="none" stroke="var(--energy)" strokeWidth="2" />
      </g>
      <g className="core-winding">
        <circle r="108" fill="none" stroke={paint("lens")} strokeWidth="35" />
        <circle r="108" fill="none" stroke="#edffff" strokeWidth="26" strokeDasharray="1 3" />
        {Array.from({ length: 16 }, (_, i) => <use key={i} href={`#${id("coil")}`} transform={`rotate(${22.5 * i})`} />)}
        <circle r="82" fill="#091c28" stroke={paint("steel")} strokeWidth="8" />
        <circle r="73" fill="none" stroke="var(--energy)" strokeWidth="5" strokeDasharray="2 3.73" />
        <circle r="64" fill="none" stroke={paint("trim")} strokeWidth="4" />
      </g>
      <g className="core-light">
        <circle r="57" fill={paint("lens")} stroke="#d2ffff" strokeWidth="2" />
        <circle className="bloom" r="178" fill={paint("bloom")} />
        <ellipse rx="216" ry="4" fill={paint("bloom")} />
        <circle r="34" fill="#faffff" />
      </g>
      <g className="core-callouts" fill="currentColor">
        <path d="M-280 -212H-188L-134 -158 M280 212H188L134 158" stroke="currentColor" fill="none" />
        <circle cx="-134" cy="-158" r="4" fill="var(--energy)" />
        <circle cx="134" cy="158" r="4" fill="var(--energy)" />
        <text x="-280" y="-224">HOUSING</text>
        <text x="280" y="235" textAnchor="end">POWER CORE</text>
      </g>
    </svg>
  );
}

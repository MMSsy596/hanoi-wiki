export function Scene() {
  return (
    <svg
      className="scene"
      viewBox="0 0 620 390"
      role="img"
      aria-label="Minh họa một buổi tụ họp bạn bè bên quán cà phê Hà Nội"
    >
      <defs>
        <pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="2" r=".5" fill="#536e54" opacity=".1" />
        </pattern>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#e5eddf" />
          <stop offset="1" stopColor="#f2efdd" />
        </linearGradient>
      </defs>
      <rect width="620" height="390" rx="28" fill="url(#sky)" />
      <circle cx="483" cy="82" r="39" fill="#f6c66f" />
      <path d="M0 270Q160 240 325 269T620 250V390H0" fill="#bec8a8" />
      <path d="M60 268V110L150 60 240 110V268" fill="#e8b986" />
      <path
        d="M47 110L150 50 251 110"
        fill="none"
        stroke="#34604c"
        strokeWidth="13"
        strokeLinejoin="round"
      />
      <path d="M81 129H220V170H81" fill="#205947" />
      <text
        x="150"
        y="155"
        textAnchor="middle"
        fill="#fff9ec"
        fontFamily="serif"
        fontSize="23"
      >
        cà phê
      </text>
      <path d="M79 181H221V209H79" fill="#f2e2bc" />
      <path
        d="M79 181h24v28H79m48-28h24v28h-24m48-28h24v28h-24"
        fill="#d77751"
      />
      <path d="M95 267v-58h46v58m21 0v-58h41v58" fill="#446b57" />
      <rect x="146" y="210" width="9" height="58" fill="#f7e6c5" />
      <path d="M301 265V131H430V265" fill="#f1dbac" />
      <path d="M290 132h151L366 92Z" fill="#75957d" />
      <rect x="321" y="155" width="25" height="40" rx="12" fill="#99ac8d" />
      <rect x="379" y="155" width="25" height="40" rx="12" fill="#99ac8d" />
      <path d="M350 265v-49q17-24 34 0v49" fill="#73907a" />
      <path
        d="M535 269V144m0 38q-64-39-41-72q22-30 41 8q30-76 52-44q24 38-32 72q81-23 50 19q-21 24-70 17"
        fill="#54795a"
        stroke="#42674c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M25 279q-21-80 15-66q23 13 3 66m-14-2q-51-42-29-49q21-3 29 49"
        fill="#77916c"
      />
      <ellipse
        cx="324"
        cy="351"
        rx="192"
        ry="23"
        fill="#567456"
        opacity=".13"
      />
      <path
        d="M234 298L219 351m149-53 18 53"
        stroke="#3c624e"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <ellipse cx="302" cy="291" rx="85" ry="18" fill="#d99864" />
      <ellipse cx="302" cy="285" rx="85" ry="17" fill="#f2c88e" />
      <path
        d="M175 306l-7 45m38-48 9 48m203-48-6 48m36-48 12 48"
        stroke="#4f7256"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M179 270q-26 9-19 42h60q3-38-19-42" fill="#d77751" />
      <circle cx="190" cy="248" r="18" fill="#edbc8a" />
      <path
        d="M171 248q-2-37 26-22q23 9 10 30l-7-17q-17 9-29 9"
        fill="#344e3d"
      />
      <path
        d="M195 276l41 5"
        stroke="#edbc8a"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d="M402 275q-17 12-10 38h57q3-32-18-39" fill="#f4e0b0" />
      <circle cx="423" cy="249" r="18" fill="#dba277" />
      <path
        d="M404 248q-2-28 22-26q26 5 19 40l-8-17q-19-2-27-9"
        fill="#334b3b"
      />
      <path
        d="M412 279l-39 5"
        stroke="#dba277"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d="M274 249q7-37 40-5l11 39h-61" fill="#6b8c74" />
      <circle cx="292" cy="225" r="17" fill="#e8b58c" />
      <path d="M275 220q-4-29 24-22q20 5 12 29l-7-13Z" fill="#3c4a36" />
      <path
        d="M260 282v-14h12v14m61-1v-14h12v14"
        stroke="#fff8e7"
        strokeWidth="8"
      />
      <ellipse cx="300" cy="285" rx="15" ry="5" fill="#eff2db" />
      <path d="M297 283l3-15 4 15" fill="#658f62" />
      <path
        d="M451 55q15-17 27 0m-14 5q16-17 29 0"
        fill="none"
        stroke="#63856c"
        strokeWidth="2"
      />
      <path d="M75 325h32m-16-16v32" stroke="#d3a457" strokeWidth="3" />
      <rect width="620" height="390" rx="28" fill="url(#grain)" />
    </svg>
  );
}

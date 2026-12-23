/** The four marks share a two-tone ink treatment at every size. */
export default function SportMark({ index }: { index: number }) {
  const gold = "var(--secondary)";
  return (
    <svg viewBox="0 0 64 64" className="sport-mark" fill="none" aria-hidden="true"
      stroke="currentColor" strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round">
      {[
        <g key="cricket">
          <g transform="rotate(41 32 32)">
            <rect x="29" y="0" width="6" height="22" rx="2" fill={gold} />
            <path d="M23 24L29 18H35L41 24V60Q32 64 23 60Z" className="fill-white" />
            <path d="M24 24L32 33L40 24M32 33V51M30 6H34M30 11H34" />
          </g>
          <circle cx="47" cy="47" r="10.5" fill={gold}/>
          <path d="M42 38Q53 45 52 56M38 42Q47 48 47 57" strokeWidth="1.7"/>
        </g>,
        <g key="football">
          <circle cx="32" cy="32" r="27" />
          <path d="M32 20L44 29L39 42H25L20 29Z" fill={gold} />
          <path d="M32 20V12M44 29L52 26M39 42L44 49M25 42L20 49M20 29L12 26"/>
          <path d="M22 7L32 12L42 7M6 35L12 26L11 15M53 15L52 26L58 35M11 49L20 49L24 57M40 57L44 49L53 49" />
        </g>,
        <g key="volleyball">
          <circle cx="32" cy="32" r="27"/>
          <path d="M10 17Q29 10 32 32Q19 43 7 42Q2 29 10 17Z" fill={gold}/>
          <path d="M7 25Q19 20 25 36M6 34Q13 31 17 40M32 32Q38 17 53 16M22 7Q31 9 37 23M31 6Q40 9 44 18M32 32Q46 37 58 30M55 44Q40 48 26 37M48 53Q30 55 18 40"/>
        </g>,
        <g key="badminton" transform="rotate(40 32 32)">
          <path d="M22 44L10 11Q13 5 21 8Q25 2 32 7Q39 2 43 8Q51 5 54 11L42 44Z" />
          <path d="M21 8L27 41M32 7V42M43 8L37 42M17 30H47" />
          <path d="M22 44H42V51A10 10 0 0 1 22 51Z" fill={gold}/>
          <path d="M22 50H42" />
        </g>
      ][index]}
    </svg>
  );
}

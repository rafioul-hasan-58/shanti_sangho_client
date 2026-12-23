import styles from "./SkatingMascot.module.css";

export default function SkaterArms() {
  return (
    <g stroke="var(--ink)" strokeWidth="3.5" fill="var(--paper)">
      <g className={styles.reach}>
        <path d="M151 119 Q114 98 84 137" fill="none" strokeWidth="16" />
        <path d="M142 113 Q111 100 85 133" fill="none" stroke="var(--green)" strokeWidth="4.5" />
        {/* Open trailing hand with a gold wristband. */}
        <g transform="translate(81 134) rotate(28)">
          <path d="M-12 0 Q-18 1 -26 12 C-31 19 -25 24 -19 19 L-16 16
            L-19 26 C-21 34 -11 36 -8 29 C-10 39 2 40 4 31
            C6 38 15 35 15 27 L14 19 C25 23 29 15 22 10 L10 2Z" />
          <path d="M-14 11 Q-8 25 13 18 L14 26 Q11 38 4 30 Q-2 39 -8 29 Q-16 35 -18 26Z"
            stroke="none" fill="var(--mint)" />
          <path d="M-8 29 L-6 22 M4 31 V23 M14 19 Q9 18 8 13" fill="none" strokeWidth="2.6" />
          <rect x="-15" y="-6" width="30" height="11" rx="5" fill="var(--secondary)" />
        </g>
      </g>
      <g className={styles.cheer}>
        <path d="M249 117 Q298 166 318 105" fill="none" strokeWidth="16" />
        <path d="M263 125 Q299 154 315 106" fill="none" stroke="var(--green)" strokeWidth="4.5" />
        {/* Raised thumb */}
        <g transform="translate(319 104) rotate(12)">
          <path d="M-12 -2 Q-23 -10 -20 -24 C-19 -30 -11 -35 -10 -44
            L-10 -52 C-10 -61 2 -60 5 -50 Q8 -42 4 -32
            L18 -32 C28 -32 29 -24 24 -21 C30 -18 29 -12 23 -10
            C25 -4 20 -1 14 0 L10 3Z" />
          <path d="M-17 -17 Q-9 -4 5 -11 L22 -10 Q23 -4 15 -2 L-10 0Z"
            stroke="none" fill="var(--mint)" />
          <path d="M24 -21 H12 M23 -10 H12 M4 -32 Q-3 -30 0 -25 Q-6 -19 0 -15 Q-4 -10 1 -7"
            strokeWidth="2.5" fill="none" />
          <rect x="-16" y="-4" width="31" height="11" rx="5" fill="var(--secondary)" />
        </g>
      </g>
    </g>
  );
}

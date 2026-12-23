import { useId } from "react";
import styles from "./SkatingMascot.module.css";

export default function SkaterFace() {
  const red = useId();
  return (
    <g transform="translate(202 117)">
      <defs>
        <radialGradient id={red} cx=".4" cy=".28" r=".74">
          <stop stopColor="var(--peach)" />
          <stop offset=".58" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--cherry)" />
        </radialGradient>
      </defs>
      {/* Follow the seam of the ball between the wings. */}
      <ellipse rx="32" ry="28" fill={`url(#${red})`} stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M-28 -6 Q-25 -16 -15 -21" stroke="var(--paper)" strokeWidth="3" opacity=".5" fill="none" />
      <path d="M-23 15 Q-12 25 1 24 Q20 24 28 8" fill="none" stroke="var(--accent)" strokeWidth="2" />
      {[-12, 13].map((x) => (
        <g key={x} transform={`translate(${x} -4)`}>
          <g className={styles.blink}>
            <ellipse rx="9" ry="11.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.7" />
            <ellipse cx="2" cy="1" rx="6" ry="8.5" fill="var(--ink)" />
            <circle cx=".5" cy="-3" r="2.6" fill="var(--paper)" />
            <circle cx="4" cy="3" r="1.2" fill="var(--paper)" />
          </g>
          <path d="M-5 -14 Q0 -18 5 -15" fill="none" stroke="var(--ink)" strokeWidth="2.8" />
          <ellipse cx={x < 0 ? -10 : 10} cy="12" rx="5" ry="2.8" fill="var(--paper)" opacity=".42" />
        </g>
      ))}
      <path d="M-14 8 Q0 13 15 7 C11 26 -10 26 -14 8Z" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2" />
      <path d="M-12 9 Q0 13 13 8 Q10 16 -8 13Z" fill="var(--paper)" />
      <path d="M-6 18 Q-1 13 7 18 Q2 22 -6 18" fill="var(--peach)" />
    </g>
  );
}

import { useId } from "react";
import styles from "./SkatingMascot.module.css";

export default function Skateboard() {
  const shoe = useId();
  return (
    <g stroke="var(--ink)" strokeWidth="3.5">
      <defs>
        <g id={shoe}>
          <path d="M-10 -18 H9 L10 -2 H-10Z" fill="var(--paper)" />
          <path d="M-9 -12 H9" stroke="var(--green)" strokeWidth="4" />
          <path fill="var(--accent)" d="M-16 13 V-4 Q-15 -10 -10 -6 Q-2 -1 6 -7 L12 -8
            Q15 -8 21 -2 Q37 -2 37 12Z" />
          <path d="M21 0 Q34 -3 36 10 H15 Q15 3 21 0" fill="var(--paper)" strokeWidth="2.5" />
          <path d="M8 -4 L4 1 M14 -2 L10 3" stroke="var(--paper)" strokeWidth="3" />
          <circle cx="-8" cy="2" r="3.5" fill="var(--secondary)" stroke="none" />
          <path d="M-17 9 H38 V12 Q38 18 31 18 H-13 Q-17 18 -17 14Z" fill="var(--paper)" />
        </g>
      </defs>

      {/* Front leg and shoe stay planted on the deck. */}
      <path d="M221 163 Q255 195 229 227" strokeWidth="18" fill="none" />
      <path d="M226 175 Q247 197 228 221" stroke="var(--green)" strokeWidth="5" fill="none" />
      <use href={`#${shoe}`} x="229" y="226" />
      {[152, 255].map((x) => (
        <g key={x} transform={`translate(${x} 263)`}>
          <path d="M-10 -13 L0 0 10 -13" strokeWidth="6" />
          <circle r="11" fill="var(--secondary)" />
          <g className={styles.wheel}>
            <path d="M-7 0 A7 7 0 0 1 0 -7 M0 7 A7 7 0 0 0 7 0"
              fill="none" stroke="var(--paper)" strokeWidth="2.5" />
            <circle r="3.5" fill="var(--ink)" stroke="none" />
          </g>
        </g>
      ))}
      <path d="M114 237 Q124 244 139 244 H269 Q284 244 294 237
        Q300 234 299 241 Q293 253 271 253 H137 Q115 253 109 241 Q108 234 114 237Z"
        fill="var(--primary-light)" />
      <path d="M177 248.5 H228" stroke="var(--lime)" strokeWidth="3" />

      {/* Two 52-unit links. Each joint rotates in its parent's coordinate space. */}
      <g transform="translate(175 162)">
        <g className={styles.hip}>
          <path d="M0 0 V52" strokeWidth="18" />
          <path d="M-3 0 V52" stroke="var(--green)" strokeWidth="5" />
          <g transform="translate(0 52)">
            <g className={styles.knee}>
              <path d="M0 0 V52" strokeWidth="18" />
              <path d="M-3 0 V52" stroke="var(--green)" strokeWidth="5" />
              <g transform="translate(0 52)">
                <g className={styles.ankle}>
                  <use href={`#${shoe}`} />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

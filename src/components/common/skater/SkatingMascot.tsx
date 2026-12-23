import { useId } from "react";
import { getImageProps } from "next/image";
import Skateboard from "./Skateboard";
import SkaterFace from "./SkaterFace";
import SkaterArms from "./SkaterArms";
import styles from "./SkatingMascot.module.css";

const { props: crest } = getImageProps({ src: "/logo.png", alt: "", width: 128, height: 128 });

/** The artwork is decorative. Its parent supplies the localized loading status. */
export default function SkatingMascot() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 400 300"
      aria-hidden="true"
      focusable="false"
      className={styles.scene}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <path id={id} d="M0 -15 Q2 -2 12 0 Q2 2 0 15 Q-2 2 -12 0 Q-2 -2 0 -15" />
      </defs>
      <circle cx="201" cy="153" r="120" fill="var(--mint)" />
      <path d="M109 87 A114 114 0 0 1 203 39 M278 69 Q287 78 294 89"
        fill="none" stroke="var(--paper)" strokeWidth="4" />
      <g fill="none" stroke="var(--green)" strokeWidth="4">
        <path className={styles.wind} d="M100 94 H55 M43 94 H38 M99 104 H78" />
        <path className={styles.wind} d="M80 187 H43 M31 187 H26 M68 197 H55" />
      </g>
      <g fill="var(--secondary)">
        <g transform="translate(110 61)">
          <use href={`#${id}`} className={styles.star} />
        </g>
        <g transform="translate(315 181)">
          <use href={`#${id}`} className={styles.star} />
        </g>
        <use href={`#${id}`} transform="translate(332 162) scale(.54)" />
      </g>
      <ellipse cx="205" cy="274" rx="101" ry="7" fill="var(--ink)" opacity=".14" />
      <path d="M69 274 H342 M353 274 H361" stroke="var(--green)" strokeWidth="3" />
      <path className={styles.road} d="M103 284 h16 m31 0 h8 m72 0 h32 m42 0 h5"
        stroke="var(--green)" strokeWidth="3" />
      <g className={styles.roll}>
        <Skateboard />
        <g className={styles.lean}>
          <SkaterArms />
          {/* Keep the silhouette intact while the crest itself is downloading. */}
          <path d="M143 78 L202 63 260 78 Q260 164 202 196 Q143 164 143 78Z"
            fill="var(--primary)" stroke="var(--ink)" strokeWidth="4" />
          <image href={crest.src} x="112" y="23" width="184" height="184" />
          <SkaterFace />
          <g transform="translate(226 47) scale(.78)">
            <use href={`#${id}`} fill="var(--paper)" className={styles.glint} />
          </g>
        </g>
      </g>
    </svg>
  );
}

"use client";

import Image from "next/image";
import { paintCoastFar, paintCoastNear } from "@/shared/lib/landscape/coast";
import { Landscape, type ScenePainter } from "./Landscape";
import styles from "./ProfileFrame.module.css";

type ProfileFrameProps = {
  image?: string;
  imageAlt?: string;
  fallbackName: string;
  /** Load it straight away. For portraits that are in view when the page opens. */
  eager?: boolean;
};

const VIEW_FROM_THE_TRAIN: ScenePainter = {
  far: paintCoastFar,
  near: (ctx, frame) => paintCoastNear(ctx, frame, { train: false, ground: false }),
};

/** A portrait in a train window. It wants a cut-out, so the landscape can go by behind it. */
export function ProfileFrame({ image, imageAlt, fallbackName, eager = false }: ProfileFrameProps) {
  return (
    <div className={styles.frame}>
      <Landscape className={styles.view} painter={VIEW_FROM_THE_TRAIN} cruise={190} start={2350} />
      {image ? (
        <Image
          src={image === "/me.jpeg" ? "/profile.png" : image}
          alt={imageAlt ?? `Portrait of ${fallbackName}`}
          width={592}
          height={630}
          sizes="(min-width: 901px) 40vw, 92vw"
          loading={eager ? "eager" : "lazy"}
          className={styles.passenger}
        />
      ) : (
        <span aria-hidden="true" className={`display ${styles.initial}`}>
          {fallbackName.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

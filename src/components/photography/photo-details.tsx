import type { Photo } from "@/data/photography-types";
import styles from "./photography.module.css";

export function PhotoDetails({ photo }: { photo: Photo }) {
  const camera = photo.camera;
  const equipment = [camera?.body, camera?.lens].filter(Boolean).join(" · ");
  const settings = [
    camera?.focalLength,
    camera?.aperture,
    camera?.shutter,
    camera?.iso != null ? `ISO ${camera.iso}` : null,
    camera?.exposureCompensation ? `${camera.exposureCompensation} EV` : null,
  ].filter((setting): setting is string => Boolean(setting));
  if (!photo.takenAt && !equipment && !settings.length) return null;

  return (
    <span className={styles.cameraData}>
      {photo.takenAt ? (
        <time dateTime={photo.takenAt}>
          {photo.takenAt.replace("T", " · ").replace(/([+-]\d{2}:\d{2})$/, " UTC$1")}
        </time>
      ) : null}
      {equipment ? <span>{equipment}</span> : null}
      {settings.length ? (
        <span className={styles.exposureData}>
          {settings.map((setting) => <span key={setting}>{setting}</span>)}
        </span>
      ) : null}
    </span>
  );
}

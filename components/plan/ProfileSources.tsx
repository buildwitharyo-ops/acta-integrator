import type { ProductProfile } from "@/lib/plan/model";
import styles from "./sidebar.module.css";

export function ProfileSources({ profile }: { profile: ProductProfile }) {
  return (
    <div className={styles.sources}>
      <p>{profile.mode}</p>
      <p>{profile.limitations}</p>
      <div>
        <a href={profile.sourceUrl} aria-label={`Spesifikasi produsen untuk ${profile.name}`} target="_blank" rel="noopener noreferrer">Spesifikasi produsen</a>
        <a href={profile.catalogUrl} aria-label={`Katalog ACTA untuk ${profile.name}`} target="_blank" rel="noopener noreferrer">Katalog ACTA</a>
      </div>
    </div>
  );
}

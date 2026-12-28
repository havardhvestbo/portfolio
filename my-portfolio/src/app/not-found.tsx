import Link from "next/link";
import { Landscape } from "@/shared/ui/Landscape";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div data-surface="sky" className={styles.lost}>
      <Landscape className={styles.view} start={5200} cruise={60} />
      <div className={styles.message}>
        <div>
          <h1 className="display display-lg">This page doesn’t exist</h1>
          <p className="mt-3">The address may have changed, or there’s a typo in it.</p>
        </div>
        <Link href="/" className="button button-sun">
          Go to the start
        </Link>
      </div>
    </div>
  );
}

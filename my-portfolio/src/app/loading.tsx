import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div role="status" data-loading data-surface="paper" className={styles.waiting}>
      <span className="sr-only">Loading</span>
      <span aria-hidden="true" className={styles.track}>
        <span className={styles.train} />
      </span>
    </div>
  );
}

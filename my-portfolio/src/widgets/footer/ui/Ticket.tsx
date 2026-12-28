"use client";

import { useEffect, useState } from "react";
import styles from "./Ticket.module.css";

const PUNCHED_FOR = 4000;

export function Ticket({ email }: { email: string }) {
  const [state, setState] = useState<"unused" | "punched" | "failed">("unused");

  useEffect(() => {
    if (state === "unused") return;
    const timer = setTimeout(() => setState("unused"), PUNCHED_FOR);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("punched");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className={styles.ticket}>
      <a href={`mailto:${email}`} className={styles.address}>
        <span>Write to me</span>
        <strong>{email}</strong>
      </a>
      <button type="button" onClick={copy} data-punched={state === "punched" || undefined} aria-label={`Copy ${email}`} className={styles.stub}>
        {state === "punched" ? "Copied" : "Copy"}
      </button>
      <p role="status" className="sr-only">
        {state === "punched" && "Email address copied."}
        {state === "failed" && `Could not copy. The address is ${email}.`}
      </p>
    </div>
  );
}

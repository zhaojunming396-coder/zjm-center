import Link from "next/link";
import type { Project } from "@/data/portfolio";
import styles from "./case-study.module.css";

export function NextProject({ project }: { project: Project }) {
  return (
    <Link className={styles.nextLink} href={project.href} prefetch={false}>
      {project.title} <span aria-hidden="true">→</span>
    </Link>
  );
}

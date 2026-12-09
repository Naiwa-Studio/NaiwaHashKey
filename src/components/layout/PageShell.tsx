import type { ReactNode } from "react";

interface PageShellProps {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}

export function PageShell({ id, eyebrow, title, subtitle, action, narrow, children }: PageShellProps) {
  return (
    <section
      className={`page-stack${narrow ? " narrow-page" : ""}`}
      aria-labelledby={id}
    >
      <header className="page-heading">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={id}>{title}</h2>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
        {action && <div className="page-heading-action">{action}</div>}
      </header>
      {children}
    </section>
  );
}

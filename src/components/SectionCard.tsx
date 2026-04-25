import type { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionCard({ title, action, children }: SectionCardProps) {
  return (
    <section className="content-panel">
      <div className="section-title">
        <div>
          <h2 className="h4 mb-1">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

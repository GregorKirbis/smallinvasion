import { useId } from 'react';
import type * as React from 'react';

export interface EditorialAccordionItem {
  readonly id: string;
  readonly title: string;
  readonly content: React.ReactNode;
  readonly defaultOpen?: boolean;
}

export interface EditorialAccordionProps {
  readonly items: ReadonlyArray<EditorialAccordionItem>;
  readonly mode?: 'single' | 'multiple';
  readonly groupName?: string;
  readonly className?: string;
}

export function EditorialAccordion({
  items,
  mode = 'single',
  groupName,
  className = '',
}: EditorialAccordionProps) {
  const generatedId = useId();
  const resolvedName = mode === 'single' ? (groupName ?? `accordion-${generatedId}`) : undefined;
  const resolvedClass = ['ds-accordion', className].filter(Boolean).join(' ');

  return (
    <div className={resolvedClass}>
      {items.map((item) => (
        <details
          key={item.id}
          name={resolvedName}
          open={item.defaultOpen}
          className="ds-accordion-item group"
        >
          <summary>
            <span>{item.title}</span>
            <span
              aria-hidden="true"
              className="inline-flex size-5 shrink-0 items-center justify-center transition-transform duration-150 group-open:rotate-45"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M7 1V13M1 7H13"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="square"
                />
              </svg>
            </span>
          </summary>
          <div className="ds-accordion-body">{item.content}</div>
        </details>
      ))}
    </div>
  );
}

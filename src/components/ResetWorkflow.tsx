import type { ReactNode } from 'react';

export interface ResetWorkflowProps {
  readonly onReset: () => void | Promise<void>;
  readonly disabled?: boolean;
  readonly children?: ReactNode;
}

/** Explicitly resets a workflow so its owner can release in-memory resources. */
export function ResetWorkflow({ onReset, disabled = false, children = 'Empezar de nuevo' }: ResetWorkflowProps) {
  return (
    <button type="button" onClick={() => void onReset()} disabled={disabled} aria-label="Restablecer flujo">
      {children}
    </button>
  );
}

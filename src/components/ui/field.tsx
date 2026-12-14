/** The canvas for this component is at tempo/designs/design-system/text-fields-and-forms/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */

import { useId, type ReactNode } from 'react';
import { cn } from './utils';

type FieldControlProps = {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
};

type FieldProps = {
  id?: string;
  label: ReactNode;
  labelClassName?: string;
  description?: ReactNode;
  error?: ReactNode;
  errorClassName?: string;
  children: (controlProps: FieldControlProps) => ReactNode;
};

// Own the label and message associations without replacing the native control.
export function Field({ id, label, labelClassName, description, error, errorClassName, children }: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = description ? `${controlId}-description` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  return (
    <div data-slot="field" className="space-y-2">
      <label htmlFor={controlId} className={cn('text-sm font-medium', labelClassName)}>{label}</label>
      {children({
        id: controlId,
        'aria-describedby': [descriptionId, errorId].filter(Boolean).join(' ') || undefined,
        'aria-invalid': errorId ? true : undefined,
      })}
      {descriptionId && <div id={descriptionId}>{description}</div>}
      {errorId && (
        <div id={errorId} role="alert" className={cn('text-sm text-feedback-error dark:text-content-primary', errorClassName)}>
          {error}
        </div>
      )}
    </div>
  );
}

import type { KeyboardEvent } from 'react';

interface FormKeyboardOptions {
  onCancel?: () => void;
  busy?: boolean;
}

export function handleFormKeyDown(
  event: KeyboardEvent<HTMLFormElement>,
  { onCancel, busy = false }: FormKeyboardOptions = {},
) {
  if (event.defaultPrevented || event.nativeEvent.isComposing) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    if (!busy) onCancel?.();
    return;
  }

  if (event.key !== 'Enter') return;
  if (busy) {
    event.preventDefault();
    return;
  }

  const target = event.target as HTMLElement;
  if (target.tagName === 'SELECT') {
    event.preventDefault();
    event.currentTarget.requestSubmit();
    return;
  }
  if (target.tagName !== 'INPUT') return;

  const type = (target as HTMLInputElement).type;
  if (type === 'button' || type === 'submit' || type === 'reset' || type === 'checkbox' || type === 'radio') {
    return;
  }

  event.preventDefault();
  event.currentTarget.requestSubmit();
}

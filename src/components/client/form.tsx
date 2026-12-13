'use client';
import { useActionState, startTransition, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

export type FormState = { error?: string; ok?: string } | undefined;
type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

export function ActionForm({ action, children, className = 'space-y-4' }: { action: Action; children: ReactNode; className?: string }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    // Envio manual: o React 19 limpa o formulário depois de uma ação; assim o jovem não perde o que escreveu em caso de erro
    <form
      action={formAction}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const sub = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        if (sub?.name) fd.set(sub.name, sub.value);
        startTransition(() => formAction(fd));
      }}
      className={className}
      noValidate
    >
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      {state?.ok && <p className="success" role="status">{state.ok}</p>}
      {children}
    </form>
  );
}

export function Submit({ children, className = 'btn-primary w-full', name, value }: { children: ReactNode; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending} name={name} value={value}>
      {pending ? '…' : children}
    </button>
  );
}

import { dismissOnBackdrop } from './drawer';

/** Bind a chooser instance to its trigger and provide the WhatsApp message for this entry point. */
export function bindBranchChooser(dialog: HTMLDialogElement, trigger: HTMLElement, getMessage: () => string) {
  const form = dialog.querySelector('form');
  const next = dialog.querySelector<HTMLAnchorElement>('[data-branch-continue]');
  if (!form || !next) return;
  const branches = [...form.querySelectorAll<HTMLInputElement>('input[name="branch"]')];
  const parentDrawer = dialog.parentElement?.closest<HTMLDialogElement>('dialog[data-site-drawer]');

  function updateLink() {
    const selected = branches.find(option => option.checked);
    if (!selected || !next) {
      next?.removeAttribute('href');
      next?.setAttribute('aria-disabled', 'true');
      return;
    }

    const url = new URL(selected.value);
    url.searchParams.set('text', getMessage());
    next.href = url.href;
    next.removeAttribute('aria-disabled');
  }

  trigger.addEventListener('click', event => {
    event.preventDefault();
    if (dialog.open) return;
    form.reset();
    updateLink();
    dialog.showModal();
  });
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', updateLink);
  dialog.querySelector('[data-branch-cancel]')?.addEventListener('click', () => dialog.close());
  next.addEventListener('click', event => {
    if (!next.hasAttribute('href')) {
      event.preventDefault();
      return;
    }
    dialog.close();
  });
  parentDrawer?.addEventListener('close', () => { if (dialog.open) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (!dialog.open && (!parentDrawer || parentDrawer.open)) trigger.focus({ preventScroll:true });
  });
  dismissOnBackdrop(dialog);
}

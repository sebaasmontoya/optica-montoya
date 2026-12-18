/**
 * Register a native dialog marked data-site-drawer. Use the returned open()
 * for switches from another drawer and the page trigger for focus restoration.
 */
export function registerDrawer(dialog: HTMLDialogElement, trigger: HTMLElement) {
  function open() {
    if (dialog.open) return;
    const previous = document.querySelector<HTMLDialogElement>('dialog[data-drawer-active]');
    if (previous) {
      previous.removeAttribute('data-drawer-active');
      previous.close();
    }
    dialog.showModal();
    dialog.setAttribute('data-drawer-active', '');
  }

  function close() {
    dialog.close();
  }

  dialog.addEventListener('close', () => {
    if (!dialog.hasAttribute('data-drawer-active') || dialog.open) return;
    dialog.removeAttribute('data-drawer-active');
    trigger.focus({ preventScroll: true });
  });

  function isBackdrop(event: MouseEvent) {
    if (event.target !== dialog) return false;
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX >= bounds.right
      || event.clientY < bounds.top || event.clientY >= bounds.bottom;
  }

  let startedOnBackdrop = false;
  dialog.addEventListener('pointerdown', event => { startedOnBackdrop = isBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (startedOnBackdrop && isBackdrop(event)) close();
    startedOnBackdrop = false;
  });

  trigger.addEventListener('click', event => {
    if (trigger instanceof HTMLAnchorElement) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
    }
    open();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-switch-drawer]').forEach(button => {
    if (button.dataset.switchDrawer !== dialog.id) return;
    button.addEventListener('click', open);
    button.hidden = false;
  });
  trigger.hidden = false;
  return { open, close };
}

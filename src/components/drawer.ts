import { setSmoothScrollPaused } from '../lib/motion';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initMobileDrawer(): void {
  const toggleBtn = document.getElementById('menu-toggle') as HTMLButtonElement | null;
  const drawer = document.getElementById('mobile-drawer') as HTMLDialogElement | null;
  const closeBtn = document.getElementById('drawer-close') as HTMLButtonElement | null;

  if (!toggleBtn || !drawer) return;

  const openDrawer = () => {
    if (drawer.open) return;
    drawer.showModal();
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('scroll-locked');
    setSmoothScrollPaused(true);
    closeBtn?.focus();
  };

  const closeDrawer = () => {
    if (!drawer.open) return;
    drawer.close();
  };

  toggleBtn.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) {
      closeDrawer();
    }
  });

  drawer.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !drawer.open) return;
    const focusables = Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hidden && el.offsetParent !== null
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  drawer.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  drawer.addEventListener('close', () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('scroll-locked');
    setSmoothScrollPaused(false);
    toggleBtn.focus();
  });
}

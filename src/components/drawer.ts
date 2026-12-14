import { setSmoothScrollPaused } from '../lib/motion';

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

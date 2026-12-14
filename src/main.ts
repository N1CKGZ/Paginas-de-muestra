import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/dm-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { FEATURED_PROJECT, PROJECTS } from './data/projects';
import { initMobileDrawer } from './components/drawer';
import { initInspector } from './components/inspector';
import { initCatalog } from './components/catalog';
import { initMotion } from './lib/motion';

function hydrateCountsAndSpotlight(
  onOpenPreview: (projectId: string, opener: HTMLElement) => void
): void {
  const padded = String(PROJECTS.length).padStart(2, '0');
  document.querySelectorAll<HTMLElement>('[data-site-count]').forEach((el) => {
    el.textContent = `${padded} sitios publicados`;
  });

  const spotlightBtn = document.getElementById('spotlight-preview-btn') as HTMLButtonElement | null;
  spotlightBtn?.addEventListener('click', () => {
    onOpenPreview(FEATURED_PROJECT.id, spotlightBtn);
  });

  const spotlightFrameBtn = document.getElementById(
    'spotlight-frame-trigger'
  ) as HTMLButtonElement | null;
  spotlightFrameBtn?.addEventListener('click', () => {
    onOpenPreview(FEATURED_PROJECT.id, spotlightFrameBtn);
  });
}

function boot(): void {
  initMobileDrawer();
  const inspector = initInspector();
  hydrateCountsAndSpotlight((projectId, opener) => inspector.open(projectId, opener));
  initCatalog((projectId, opener) => inspector.open(projectId, opener));
  initMotion();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

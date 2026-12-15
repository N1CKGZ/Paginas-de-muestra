import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/dm-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { initMobileDrawer } from './components/drawer';
import { initInspector } from './components/inspector';
import { initRecommender } from './components/recommender';
import { initCatalog } from './components/catalog';
import { initMotion } from './lib/motion';

function bindHeroVerticalShortcuts(
  selectBusiness: (projectId: string, options?: { scroll?: boolean; focusTab?: boolean }) => void
): void {
  document.querySelectorAll<HTMLButtonElement>('[data-jump-business]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.jumpBusiness;
      if (targetId) {
        selectBusiness(targetId, { scroll: true, focusTab: false });
      }
    });
  });
}

function boot(): void {
  initMobileDrawer();
  const inspector = initInspector();
  const recommender = initRecommender((projectId, opener) => inspector.open(projectId, opener));
  bindHeroVerticalShortcuts((projectId, options) => recommender.select(projectId, options));
  initCatalog((projectId, opener) => inspector.open(projectId, opener));
  initMotion();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

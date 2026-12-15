import {
  DEFAULT_BUSINESS_PROJECT,
  PROJECTS,
  type ProjectEntry,
  buildWhatsAppUrl,
  getProjectById,
} from '../data/projects';
import { prefersReducedMotion } from '../lib/motion';

export interface RecommenderController {
  select: (projectId: string, options?: { scroll?: boolean; focusTab?: boolean }) => void;
  getActiveId: () => string;
}

export function initRecommender(
  onOpenPreview: (projectId: string, opener: HTMLElement) => void
): RecommenderController {
  const tablist = document.getElementById('business-tablist');
  const panel = document.getElementById('recommender-panel');
  const headlineEl = document.getElementById('rec-headline');
  const demoBadgeEl = document.getElementById('rec-demo-label');
  const sectorEl = document.getElementById('rec-sector');
  const painEl = document.getElementById('rec-pain');
  const featEls = [
    document.getElementById('rec-feat-1'),
    document.getElementById('rec-feat-2'),
    document.getElementById('rec-feat-3'),
  ];
  const browserUrlEl = document.getElementById('rec-browser-url');
  const desktopImg = document.getElementById('rec-desktop-img') as HTMLImageElement | null;
  const mobileImg = document.getElementById('rec-mobile-img') as HTMLImageElement | null;
  const frameTrigger = document.getElementById('rec-frame-trigger') as HTMLButtonElement | null;
  const swatchesWrap = document.getElementById('rec-swatches');
  const liveLink = document.getElementById('rec-live-link') as HTMLAnchorElement | null;
  const inspectBtn = document.getElementById('rec-inspect-btn') as HTMLButtonElement | null;
  const whatsappLink = document.getElementById('rec-whatsapp-link') as HTMLAnchorElement | null;

  let activeProject: ProjectEntry = DEFAULT_BUSINESS_PROJECT;
  const tabButtons: HTMLButtonElement[] = [];

  const patchPanel = (project: ProjectEntry) => {
    activeProject = project;

    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.businessId === project.id;
      btn.setAttribute('aria-selected', String(isActive));
      btn.tabIndex = isActive ? 0 : -1;
    });

    if (panel) {
      panel.setAttribute('aria-labelledby', `tab-${project.id}`);
      panel.dataset.activeProject = project.id;
    }

    if (headlineEl) headlineEl.textContent = project.recommenderHeadline;
    if (demoBadgeEl) demoBadgeEl.textContent = `Demo ${project.shortName}`;
    if (sectorEl) sectorEl.textContent = project.sector;
    if (painEl) painEl.textContent = project.operationalPain;

    project.keyFeatures.forEach((feat, idx) => {
      const el = featEls[idx];
      if (el) el.textContent = feat;
    });

    if (browserUrlEl) {
      browserUrlEl.textContent = project.liveUrl.replace(/^https?:\/\//, '');
    }

    if (desktopImg) {
      desktopImg.src = project.previews.desktop;
      desktopImg.alt = project.previews.desktopAlt;
    }

    if (mobileImg) {
      mobileImg.src = project.previews.mobile;
      mobileImg.alt = project.previews.mobileAlt;
    }

    if (frameTrigger) {
      frameTrigger.setAttribute(
        'aria-label',
        `Inspeccionar ${project.title} en escritorio y móvil`
      );
    }

    if (swatchesWrap) {
      swatchesWrap.replaceChildren(
        ...project.palette.map((swatch) => {
          const chip = document.createElement('span');
          chip.className = 'swatch-chip';

          const dot = document.createElement('span');
          dot.className = 'swatch-dot';
          dot.style.backgroundColor = swatch.hex;

          const label = document.createElement('span');
          label.className = 'mono';
          label.textContent = swatch.hex;

          chip.append(dot, label);
          return chip;
        })
      );
    }

    if (liveLink) {
      liveLink.href = project.liveUrl;
      liveLink.setAttribute('aria-label', `Probar demo en vivo de ${project.title}`);
    }

    if (whatsappLink) {
      whatsappLink.href = buildWhatsAppUrl(project.whatsappText);
      whatsappLink.setAttribute(
        'aria-label',
        `Cotizar una página similar a ${project.shortName} por WhatsApp`
      );
    }
  };

  const select = (
    projectId: string,
    options: { scroll?: boolean; focusTab?: boolean } = {}
  ) => {
    const target = getProjectById(projectId);
    if (!target) return;

    const applyUpdate = () => patchPanel(target);

    if (target.id !== activeProject.id) {
      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => void;
      };
      if (!prefersReducedMotion() && typeof docWithVT.startViewTransition === 'function') {
        docWithVT.startViewTransition(applyUpdate);
      } else {
        applyUpdate();
      }
    }

    if (options.focusTab) {
      const matchingBtn = tabButtons.find((btn) => btn.dataset.businessId === target.id);
      matchingBtn?.focus();
    }

    if (options.scroll) {
      const section = document.getElementById('por-negocio');
      section?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  if (tablist) {
    PROJECTS.forEach((project, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `tab-${project.id}`;
      btn.className = 'business-tab';
      btn.role = 'tab';
      btn.dataset.businessId = project.id;
      btn.setAttribute('aria-controls', 'recommender-panel');
      btn.setAttribute('aria-selected', String(project.id === activeProject.id));
      btn.tabIndex = project.id === activeProject.id ? 0 : -1;

      const num = document.createElement('span');
      num.className = 'business-tab-index';
      num.textContent = project.index;

      const label = document.createElement('span');
      label.className = 'business-tab-label';
      label.textContent = project.businessTabLabel;

      btn.append(num, label);

      btn.addEventListener('click', () => select(project.id));
      btn.addEventListener('keydown', (event) => {
        let nextIdx = -1;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIdx = (idx + 1) % PROJECTS.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIdx = (idx - 1 + PROJECTS.length) % PROJECTS.length;
        } else if (event.key === 'Home') {
          nextIdx = 0;
        } else if (event.key === 'End') {
          nextIdx = PROJECTS.length - 1;
        }

        if (nextIdx !== -1) {
          event.preventDefault();
          select(PROJECTS[nextIdx].id, { focusTab: true });
        }
      });

      tabButtons.push(btn);
    });

    tablist.replaceChildren(...tabButtons);
  }

  frameTrigger?.addEventListener('click', () => {
    onOpenPreview(activeProject.id, frameTrigger);
  });

  inspectBtn?.addEventListener('click', () => {
    onOpenPreview(activeProject.id, inspectBtn);
  });

  // Initial state hydration
  patchPanel(activeProject);

  return {
    select,
    getActiveId: () => activeProject.id,
  };
}

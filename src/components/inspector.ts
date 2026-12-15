import { type ProjectEntry, buildWhatsAppUrl, getProjectById } from '../data/projects';
import { setSmoothScrollPaused } from '../lib/motion';

type DeviceMode = 'desktop' | 'mobile';
type RenderMode = 'live' | 'screenshot';

export interface InspectorController {
  open: (projectId: string, opener?: HTMLElement | null) => void;
  close: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initInspector(): InspectorController {
  const dialog = document.getElementById('inspector-modal') as HTMLDialogElement | null;
  const titleEl = document.getElementById('inspector-title');
  const urlEl = document.getElementById('inspector-url');
  const stageViewport = document.getElementById('stage-viewport');
  const iframe = document.getElementById('inspector-iframe') as HTMLIFrameElement | null;
  const screenshot = document.getElementById('inspector-screenshot') as HTMLImageElement | null;
  const loadingEl = document.getElementById('stage-loading');
  const loadingMsg = document.getElementById('stage-loading-msg');
  const switchScreenshotBtn = document.getElementById(
    'stage-fallback-btn'
  ) as HTMLButtonElement | null;
  const liveLink = document.getElementById('inspector-live-link') as HTMLAnchorElement | null;
  const quoteLink = document.getElementById('inspector-quote-link') as HTMLAnchorElement | null;
  const idealEl = document.getElementById('inspector-ideal');
  const benefitEl = document.getElementById('inspector-benefit');
  const closeBtn = document.getElementById('inspector-close') as HTMLButtonElement | null;

  const deviceButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-inspector-device]')
  );
  const modeButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-inspector-mode]')
  );

  let activeProject: ProjectEntry | null = null;
  let deviceMode: DeviceMode = 'desktop';
  let renderMode: RenderMode = 'live';
  let lastOpener: HTMLElement | null = null;
  let loadTimer: number | null = null;

  const clearLoadTimer = () => {
    if (loadTimer !== null) {
      window.clearTimeout(loadTimer);
      loadTimer = null;
    }
  };

  const syncDeviceUI = () => {
    if (stageViewport) {
      stageViewport.dataset.device = deviceMode;
    }
    deviceButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.inspectorDevice === deviceMode));
    });
    if (activeProject && screenshot) {
      screenshot.src =
        deviceMode === 'desktop' ? activeProject.previews.desktop : activeProject.previews.mobile;
      screenshot.alt =
        deviceMode === 'desktop'
          ? activeProject.previews.desktopAlt
          : activeProject.previews.mobileAlt;
    }
  };

  const syncRenderUI = () => {
    modeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.inspectorMode === renderMode));
    });

    if (!activeProject || !iframe || !screenshot || !loadingEl) return;

    clearLoadTimer();

    if (renderMode === 'screenshot') {
      iframe.hidden = true;
      iframe.src = 'about:blank';
      loadingEl.hidden = true;
      screenshot.hidden = false;
      screenshot.src =
        deviceMode === 'desktop' ? activeProject.previews.desktop : activeProject.previews.mobile;
      screenshot.alt =
        deviceMode === 'desktop'
          ? activeProject.previews.desktopAlt
          : activeProject.previews.mobileAlt;
    } else {
      screenshot.hidden = true;
      iframe.hidden = false;
      loadingEl.hidden = false;
      if (loadingMsg) {
        loadingMsg.textContent = `Cargando ${activeProject.title} en vivo…`;
      }
      iframe.title = `Vista interactiva en vivo de ${activeProject.title}`;
      iframe.src = activeProject.liveUrl;

      loadTimer = window.setTimeout(() => {
        if (loadingMsg && !loadingEl.hidden) {
          loadingMsg.textContent =
            'La carga externa tarda más de lo esperado. Puedes ver la captura fiel o abrir la demo en pestaña nueva.';
        }
      }, 5500);
    }
  };

  const populateMetadata = (project: ProjectEntry) => {
    if (titleEl) titleEl.textContent = project.title;
    if (urlEl) urlEl.textContent = project.liveUrl.replace(/^https?:\/\//, '');
    if (idealEl) idealEl.textContent = project.idealFor;
    if (benefitEl) benefitEl.textContent = project.salesBenefit;
    if (liveLink) liveLink.href = project.liveUrl;
    if (quoteLink) {
      quoteLink.href = buildWhatsAppUrl(project.whatsappText);
      quoteLink.setAttribute(
        'aria-label',
        `Cotizar una página similar a ${project.shortName} por WhatsApp`
      );
    }
  };

  const open = (projectId: string, opener?: HTMLElement | null) => {
    const project = getProjectById(projectId);
    if (!project || !dialog) return;

    activeProject = project;
    lastOpener = opener ?? (document.activeElement as HTMLElement | null);
    deviceMode = window.innerWidth < 768 ? 'mobile' : 'desktop';
    renderMode = 'live';

    populateMetadata(project);
    syncDeviceUI();
    syncRenderUI();

    if (!dialog.open) {
      dialog.showModal();
    }
    document.body.classList.add('scroll-locked');
    setSmoothScrollPaused(true);
    closeBtn?.focus();
  };

  const close = () => {
    if (!dialog || !dialog.open) return;
    dialog.close();
  };

  iframe?.addEventListener('load', () => {
    if (!iframe.src || iframe.src === 'about:blank') return;
    clearLoadTimer();
    if (loadingEl) loadingEl.hidden = true;
  });

  deviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.inspectorDevice as DeviceMode | undefined;
      if (!next || next === deviceMode) return;
      deviceMode = next;
      syncDeviceUI();
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.inspectorMode as RenderMode | undefined;
      if (!next || next === renderMode) return;
      renderMode = next;
      syncRenderUI();
    });
  });

  switchScreenshotBtn?.addEventListener('click', () => {
    renderMode = 'screenshot';
    syncRenderUI();
  });

  closeBtn?.addEventListener('click', close);

  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) {
      close();
    }
  });

  dialog?.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !dialog.open) return;
    const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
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

  dialog?.addEventListener('close', () => {
    clearLoadTimer();
    if (iframe) iframe.src = 'about:blank';
    document.body.classList.remove('scroll-locked');
    setSmoothScrollPaused(false);
    lastOpener?.focus();
    lastOpener = null;
  });

  return { open, close };
}

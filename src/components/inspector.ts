import { type ProjectEntry, getProjectById } from '../data/projects';
import { setSmoothScrollPaused } from '../lib/motion';

type DeviceMode = 'desktop' | 'mobile';
type RenderMode = 'live' | 'screenshot';

export interface InspectorController {
  open: (projectId: string, opener?: HTMLElement | null) => void;
  close: () => void;
}

export function initInspector(): InspectorController {
  const dialog = document.getElementById('inspector-modal') as HTMLDialogElement | null;
  const titleEl = document.getElementById('inspector-title');
  const urlEl = document.getElementById('inspector-url');
  const stageViewport = document.getElementById('stage-viewport');
  const iframe = document.getElementById('inspector-iframe') as HTMLIFrameElement | null;
  const screenshot = document.getElementById('inspector-screenshot') as HTMLImageElement | null;
  const loadingEl = document.getElementById('stage-loading');
  const loadingMsg = document.getElementById('stage-loading-msg');
  const switchScreenshotBtn = document.getElementById('stage-fallback-btn') as HTMLButtonElement | null;
  const liveLink = document.getElementById('inspector-live-link') as HTMLAnchorElement | null;
  const repoLink = document.getElementById('inspector-repo-link') as HTMLAnchorElement | null;
  const swatchesWrap = document.getElementById('inspector-swatches');
  const stackWrap = document.getElementById('inspector-stack');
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
            'La carga externa tarda más de lo esperado. Puedes ver la captura local o abrir el sitio directo.';
        }
      }, 5500);
    }
  };

  const populateMetadata = (project: ProjectEntry) => {
    if (titleEl) titleEl.textContent = project.title;
    if (urlEl) urlEl.textContent = project.liveUrl.replace(/^https?:\/\//, '');
    if (liveLink) liveLink.href = project.liveUrl;
    if (repoLink) repoLink.href = project.repoUrl;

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

    if (stackWrap) {
      stackWrap.replaceChildren(
        ...project.stack.map((tech) => {
          const pill = document.createElement('span');
          pill.className = 'stack-pill';
          pill.textContent = tech;
          return pill;
        })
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

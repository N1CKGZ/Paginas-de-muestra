import {
  CATEGORIES,
  PROJECTS,
  type CategoryId,
  type ProjectEntry,
  getCategoryCount,
} from '../data/projects';
import { ICONS } from '../lib/icons';
import { animateFlipChange } from '../lib/motion';

type ViewMode = 'exhibicion' | 'indice';

export function initCatalog(onOpenPreview: (projectId: string, opener: HTMLElement) => void): void {
  const filterWrap = document.getElementById('catalog-filters');
  const countEl = document.getElementById('catalog-count');
  const galleryPanel = document.getElementById('view-exhibicion');
  const galleryGrid = document.getElementById('gallery-grid');
  const indexPanel = document.getElementById('view-indice');
  const indexList = document.getElementById('index-list');
  const previewImg = document.getElementById('index-preview-img') as HTMLImageElement | null;
  const previewUrl = document.getElementById('index-preview-url');
  const previewTitle = document.getElementById('index-preview-title');
  const previewSector = document.getElementById('index-preview-sector');
  const previewOpenBtn = document.getElementById('index-preview-open') as HTMLButtonElement | null;
  const viewButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-view-mode]'));

  if (!filterWrap || !galleryGrid || !indexList || !galleryPanel || !indexPanel) return;

  let activeCategory: CategoryId = 'todos';
  let activeView: ViewMode = 'exhibicion';
  let activeIndexProjectId = PROJECTS[0].id;

  // 1. Build filter buttons once
  filterWrap.replaceChildren(
    ...CATEGORIES.map((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.dataset.category = cat.id;
      btn.setAttribute('aria-pressed', String(cat.id === activeCategory));

      const label = document.createElement('span');
      label.textContent = cat.label;

      const count = document.createElement('span');
      count.className = 'filter-count';
      count.textContent = String(getCategoryCount(cat.id));

      btn.append(label, count);
      btn.addEventListener('click', () => setCategory(cat.id));
      return btn;
    })
  );

  // 2. Build all 5 Gallery cards once (surgical visibility toggling via GSAP Flip)
  const cardElements: HTMLElement[] = PROJECTS.map((project) =>
    createProjectCard(project, onOpenPreview)
  );
  galleryGrid.replaceChildren(...cardElements);

  // 3. Build all 5 Index table rows once
  const rowElements: HTMLElement[] = PROJECTS.map((project) =>
    createIndexRow(project, onOpenPreview, (entry) => updateIndexPreview(entry))
  );
  indexList.replaceChildren(...rowElements);

  const updateIndexPreview = (project: ProjectEntry) => {
    activeIndexProjectId = project.id;
    rowElements.forEach((row) => {
      row.classList.toggle('is-active', row.dataset.projectId === project.id);
    });
    if (previewImg) {
      previewImg.src = project.previews.desktop;
      previewImg.alt = project.previews.desktopAlt;
    }
    if (previewUrl) {
      previewUrl.textContent = project.liveUrl.replace(/^https?:\/\//, '');
    }
    if (previewTitle) {
      previewTitle.textContent = project.title;
    }
    if (previewSector) {
      previewSector.textContent = project.sector;
    }
  };

  previewOpenBtn?.addEventListener('click', () => {
    onOpenPreview(activeIndexProjectId, previewOpenBtn);
  });

  updateIndexPreview(PROJECTS[0]);

  const setCategory = (category: CategoryId) => {
    if (category === activeCategory) return;
    activeCategory = category;

    filterWrap.querySelectorAll<HTMLButtonElement>('.filter-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.category === activeCategory));
    });

    const visibleProjects = PROJECTS.filter(
      (p) => activeCategory === 'todos' || p.category === activeCategory
    );

    const mutateDOM = () => {
      cardElements.forEach((card) => {
        const matches = activeCategory === 'todos' || card.dataset.category === activeCategory;
        card.classList.toggle('is-hidden', !matches);
        // Featured wide layout applies only when viewing the full catalog
        if (card.dataset.projectId === 'optica-solano') {
          card.dataset.featured = activeCategory === 'todos' ? 'true' : 'false';
        }
      });

      rowElements.forEach((row) => {
        const matches = activeCategory === 'todos' || row.dataset.category === activeCategory;
        row.classList.toggle('is-hidden', !matches);
      });
    };

    if (activeView === 'exhibicion') {
      animateFlipChange(cardElements, mutateDOM);
    } else {
      mutateDOM();
    }

    if (visibleProjects.length > 0 && !visibleProjects.some((p) => p.id === activeIndexProjectId)) {
      updateIndexPreview(visibleProjects[0]);
    }

    if (countEl) {
      const total = PROJECTS.length;
      const shown = visibleProjects.length;
      countEl.textContent =
        shown === 1
          ? `Mostrando 1 de ${total} sitios`
          : `Mostrando ${shown} de ${total} sitios`;
    }
  };

  const setView = (view: ViewMode) => {
    if (view === activeView) return;
    activeView = view;

    const applyView = () => {
      galleryPanel.hidden = activeView !== 'exhibicion';
      indexPanel.hidden = activeView !== 'indice';
      viewButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.viewMode === activeView));
      });
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(applyView);
    } else {
      applyView();
    }
  };

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.viewMode as ViewMode | undefined;
      if (mode) setView(mode);
    });
  });
}

function createProjectCard(
  project: ProjectEntry,
  onOpenPreview: (projectId: string, opener: HTMLElement) => void
): HTMLElement {
  const article = document.createElement('article');
  article.className = 'project-card';
  article.dataset.projectId = project.id;
  article.dataset.category = project.category;
  if (project.featured) {
    article.dataset.featured = 'true';
  }

  // Media preview column
  const media = document.createElement('div');
  media.className = 'card-media';

  const shotBtn = document.createElement('button');
  shotBtn.type = 'button';
  shotBtn.className = 'card-shot-trigger';
  shotBtn.setAttribute('aria-label', `Abrir vista previa interactiva de ${project.title}`);

  const shotBar = document.createElement('div');
  shotBar.className = 'browser-bar';
  shotBar.innerHTML = `<span class="browser-dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="browser-url">${project.liveUrl.replace(/^https?:\/\//, '')}</span>`;

  const shotFrame = document.createElement('div');
  shotFrame.className = 'card-shot';

  const img = document.createElement('img');
  img.src = project.previews.desktop;
  img.alt = project.previews.desktopAlt;
  img.width = 1440;
  img.height = 900;
  img.loading = 'lazy';
  img.decoding = 'async';

  shotFrame.append(img);
  shotBtn.append(shotBar, shotFrame);
  shotBtn.addEventListener('click', () => onOpenPreview(project.id, shotBtn));
  media.append(shotBtn);

  // Content body column
  const body = document.createElement('div');
  body.className = 'card-body';

  const metaRow = document.createElement('div');
  metaRow.className = 'card-meta-row';
  metaRow.innerHTML = `<span class="card-index">${project.index} · ${project.categoryLabel}</span><span class="mono">${project.year}</span>`;

  const title = document.createElement('h3');
  title.className = 'card-title';
  title.textContent = project.title;

  const tagline = document.createElement('p');
  tagline.className = 'card-tagline';
  tagline.textContent = project.tagline;

  let featuredExtra: HTMLElement | null = null;
  if (project.featured) {
    featuredExtra = document.createElement('div');
    featuredExtra.className = 'card-featured-extra';

    const summary = document.createElement('p');
    summary.className = 'card-summary';
    summary.textContent = project.summary;

    const urlMeta = document.createElement('p');
    urlMeta.className = 'card-repo-meta mono';
    urlMeta.textContent = project.repoSlug;

    featuredExtra.append(summary, urlMeta);
  }

  const detailsRow = document.createElement('div');
  detailsRow.className = 'card-details-row';

  const stackList = document.createElement('div');
  stackList.className = 'stack-list';
  project.stack.slice(0, project.featured ? 4 : 3).forEach((item) => {
    const pill = document.createElement('span');
    pill.className = 'stack-pill';
    pill.textContent = item;
    stackList.append(pill);
  });

  const paletteMini = document.createElement('div');
  paletteMini.className = 'palette-mini';
  paletteMini.setAttribute('aria-label', `Paleta cromática de ${project.title}`);
  project.palette.forEach((swatch) => {
    const dot = document.createElement('span');
    dot.className = 'swatch-dot';
    dot.style.backgroundColor = swatch.hex;
    dot.title = `${swatch.name} (${swatch.hex})`;
    paletteMini.append(dot);
  });

  detailsRow.append(stackList, paletteMini);

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const liveLink = document.createElement('a');
  liveLink.href = project.liveUrl;
  liveLink.target = '_blank';
  liveLink.rel = 'noopener noreferrer';
  liveLink.className = 'btn btn-primary';
  liveLink.innerHTML = `<span>Ver sitio en vivo</span>${ICONS.arrowUpRight}`;

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.className = 'btn btn-secondary';
  previewBtn.innerHTML = `${ICONS.eye}<span>Vista previa</span>`;
  previewBtn.addEventListener('click', () => onOpenPreview(project.id, previewBtn));

  actions.append(liveLink, previewBtn);
  if (featuredExtra) {
    body.append(metaRow, title, tagline, featuredExtra, detailsRow, actions);
  } else {
    body.append(metaRow, title, tagline, detailsRow, actions);
  }
  article.append(media, body);

  return article;
}

function createIndexRow(
  project: ProjectEntry,
  onOpenPreview: (projectId: string, opener: HTMLElement) => void,
  onFocusProject: (project: ProjectEntry) => void
): HTMLElement {
  const row = document.createElement('div');
  row.className = 'index-row';
  row.dataset.projectId = project.id;
  row.dataset.category = project.category;

  row.addEventListener('mouseenter', () => onFocusProject(project));
  row.addEventListener('focusin', () => onFocusProject(project));

  const num = document.createElement('span');
  num.className = 'index-num';
  num.textContent = project.index;

  const titleCol = document.createElement('div');
  titleCol.className = 'index-title-col';

  const name = document.createElement('span');
  name.className = 'index-name';
  name.textContent = project.title;

  const url = document.createElement('span');
  url.className = 'index-url';
  url.textContent = project.liveUrl.replace(/^https?:\/\//, '');

  titleCol.append(name, url);

  const sector = document.createElement('span');
  sector.className = 'index-sector';
  sector.textContent = project.sector;

  const actions = document.createElement('div');
  actions.className = 'index-actions';

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.className = 'btn btn-secondary';
  previewBtn.innerHTML = `${ICONS.eye}<span>Vista previa</span>`;
  previewBtn.addEventListener('click', () => onOpenPreview(project.id, previewBtn));

  const liveLink = document.createElement('a');
  liveLink.href = project.liveUrl;
  liveLink.target = '_blank';
  liveLink.rel = 'noopener noreferrer';
  liveLink.className = 'btn btn-primary';
  liveLink.setAttribute('aria-label', `Abrir ${project.title} en vivo`);
  liveLink.innerHTML = `<span>Abrir</span>${ICONS.arrowUpRight}`;

  actions.append(previewBtn, liveLink);
  row.append(num, titleCol, sector, actions);

  return row;
}

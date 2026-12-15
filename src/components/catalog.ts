import {
  CATEGORIES,
  PROJECTS,
  type CategoryId,
  type ProjectEntry,
  buildWhatsAppUrl,
  getCategoryCount,
} from '../data/projects';
import { ICONS } from '../lib/icons';
import { animateFlipChange, prefersReducedMotion } from '../lib/motion';

type ViewMode = 'exhibicion' | 'indice';

export function initCatalog(
  onOpenPreview: (projectId: string, opener: HTMLElement) => void
): void {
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
      count.textContent = `(${getCategoryCount(cat.id)})`;

      btn.append(label, count);
      btn.addEventListener('click', () => setCategory(cat.id));
      return btn;
    })
  );

  // 2. Build all 5 editorial catalog entries once (toggled via GSAP Flip)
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
      previewSector.textContent = project.idealFor;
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
        if (card.dataset.projectId === 'optica-solano') {
          card.dataset.wide = activeCategory === 'todos' ? 'true' : 'false';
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
          ? `Mostrando 1 de ${total} demos`
          : `Mostrando ${shown} de ${total} demos`;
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
    if (!prefersReducedMotion() && typeof docWithVT.startViewTransition === 'function') {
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
  article.className = 'demo-entry';
  article.dataset.projectId = project.id;
  article.dataset.category = project.category;
  if (project.id === 'optica-solano') {
    article.dataset.wide = 'true';
  }

  // Media preview column (clean single-frame browser shot, no nested borders)
  const media = document.createElement('div');
  media.className = 'demo-entry-media';

  const shotBtn = document.createElement('button');
  shotBtn.type = 'button';
  shotBtn.className = 'card-shot-trigger';
  shotBtn.setAttribute('aria-label', `Inspeccionar ${project.title} en escritorio y móvil`);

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
  body.className = 'demo-entry-body';

  const metaRow = document.createElement('div');
  metaRow.className = 'card-meta-row';

  const indexSpan = document.createElement('span');
  indexSpan.className = 'card-index';
  indexSpan.textContent = project.categoryLabel;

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

  metaRow.append(indexSpan, paletteMini);

  const title = document.createElement('h3');
  title.className = 'card-title';
  title.textContent = project.title;

  const ideal = document.createElement('p');
  ideal.className = 'demo-ideal';
  ideal.textContent = project.idealFor;

  const benefitWrap = document.createElement('div');
  benefitWrap.className = 'demo-benefit';

  const benefitLabel = document.createElement('span');
  benefitLabel.className = 'demo-benefit-label';
  benefitLabel.textContent = 'Por qué te ayuda a vender';

  const benefitText = document.createElement('p');
  benefitText.className = 'demo-benefit-copy';
  benefitText.textContent = project.salesBenefit;

  benefitWrap.append(benefitLabel, benefitText);

  const featureTags = document.createElement('ul');
  featureTags.className = 'feature-tag-list';
  featureTags.setAttribute('aria-label', `Funciones principales de ${project.title}`);
  project.featureTags.forEach((tag) => {
    const li = document.createElement('li');
    li.className = 'feature-tag';
    li.textContent = tag;
    featureTags.append(li);
  });

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const liveLink = document.createElement('a');
  liveLink.href = project.liveUrl;
  liveLink.target = '_blank';
  liveLink.rel = 'noopener noreferrer';
  liveLink.className = 'btn btn-primary';
  liveLink.innerHTML = `<span>Probar demo en vivo</span>${ICONS.arrowUpRight}`;

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.className = 'btn btn-secondary';
  previewBtn.innerHTML = `${ICONS.eye}<span>Inspeccionar</span>`;
  previewBtn.addEventListener('click', () => onOpenPreview(project.id, previewBtn));

  const quoteLink = document.createElement('a');
  quoteLink.href = buildWhatsAppUrl(project.whatsappText);
  quoteLink.target = '_blank';
  quoteLink.rel = 'noopener noreferrer';
  quoteLink.className = 'btn btn-ghost';
  quoteLink.innerHTML = `<span>Cotizar similar</span>${ICONS.arrowUpRight}`;

  actions.append(liveLink, previewBtn, quoteLink);
  body.append(metaRow, title, ideal, benefitWrap, featureTags, actions);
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

  const ideal = document.createElement('span');
  ideal.className = 'index-url';
  ideal.textContent = project.idealFor;

  titleCol.append(name, ideal);

  const sector = document.createElement('span');
  sector.className = 'index-sector';
  sector.textContent = project.businessTabLabel;

  const actions = document.createElement('div');
  actions.className = 'index-actions';

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.className = 'btn btn-secondary';
  previewBtn.innerHTML = `${ICONS.eye}<span>Inspeccionar</span>`;
  previewBtn.addEventListener('click', () => onOpenPreview(project.id, previewBtn));

  const liveLink = document.createElement('a');
  liveLink.href = project.liveUrl;
  liveLink.target = '_blank';
  liveLink.rel = 'noopener noreferrer';
  liveLink.className = 'btn btn-primary';
  liveLink.setAttribute('aria-label', `Probar demo en vivo de ${project.title}`);
  liveLink.innerHTML = `<span>Abrir</span>${ICONS.arrowUpRight}`;

  actions.append(previewBtn, liveLink);
  row.append(num, titleCol, sector, actions);

  return row;
}

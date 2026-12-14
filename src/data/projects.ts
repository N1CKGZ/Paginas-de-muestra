export type CategoryId =
  | 'todos'
  | 'optica-salud'
  | 'estetica-barberia'
  | 'gastronomia-reposteria';

export interface PaletteSwatch {
  name: string;
  hex: string;
}

export interface ProjectEntry {
  id: string;
  index: string;
  title: string;
  sector: string;
  category: Exclude<CategoryId, 'todos'>;
  categoryLabel: string;
  year: string;
  featured?: boolean;
  tagline: string;
  summary: string;
  liveUrl: string;
  repoUrl: string;
  repoSlug: string;
  stack: string[];
  highlights: string[];
  palette: PaletteSwatch[];
  previews: {
    desktop: string;
    mobile: string;
    desktopAlt: string;
    mobileAlt: string;
  };
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'optica-salud', label: 'Óptica y salud' },
  { id: 'estetica-barberia', label: 'Estética y barbería' },
  { id: 'gastronomia-reposteria', label: 'Gastronomía y repostería' },
];

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'optica-solano',
    index: '01',
    title: 'Óptica Solano',
    sector: 'Óptica independiente y gabinete clínico',
    category: 'optica-salud',
    categoryLabel: 'Óptica y salud',
    year: '2026',
    featured: true,
    tagline: 'Taller óptico en Roma Norte con catálogo curado, selector de índice refractivo y agenda clínica real.',
    summary:
      'Construido como una publicación editorial interactiva en papel mineral y cobalto óptico. Incluye ficha técnica por armazón con medidas milimétricas, simulador comparativo de lentes (1.56, 1.60, 1.67) y agendamiento por bloques de 45 minutos sin choques de cierre.',
    liveUrl: 'https://n1ckgz.github.io/demo-optica-solano/',
    repoUrl: 'https://github.com/N1CKGZ/demo-optica-solano',
    repoSlug: 'N1CKGZ/demo-optica-solano',
    stack: ['Vite', 'TypeScript', 'CSS por capas', 'GSAP + Lenis', 'Fuentes locales'],
    highlights: [
      'Catálogo filtrable con transiciones de estado y dossier lateral de medidas ópticas',
      'Comparador táctil de espesores y tratamientos antirreflejantes sin recargar la página',
      'Fotografía de producto unificada en WebP y accesibilidad completa por teclado',
    ],
    palette: [
      { name: 'Papel calizo', hex: '#F3F2EC' },
      { name: 'Pizarra óptica', hex: '#121E24' },
      { name: 'Cobalto estudio', hex: '#1B49C4' },
      { name: 'Vidrio botella', hex: '#1E4D3B' },
    ],
    previews: {
      desktop: './previews/optica-solano-desktop.webp',
      mobile: './previews/optica-solano-mobile.webp',
      desktopAlt: 'Vista de escritorio del sitio web de Óptica Solano mostrando portada editorial y catálogo óptico',
      mobileAlt: 'Vista móvil del sitio web de Óptica Solano en formato vertical de teléfono',
    },
  },
  {
    id: 'demo-aura-estetica',
    index: '02',
    title: 'Aura Estética & Nail Studio',
    sector: 'Estética, uñas y cuidado facial',
    category: 'estetica-barberia',
    categoryLabel: 'Estética y barbería',
    year: '2026',
    tagline: 'Diseño de uñas, colorimetría y cuidado facial con selección de servicios y cita directa por WhatsApp.',
    summary:
      'Carta de servicios organizada por especialidad (uñas, cabello, cejas, pestañas y faciales) con duración estimada por tratamiento, sumador interactivo de tiempos y envío estructurado de cita a WhatsApp.',
    liveUrl: 'https://n1ckgz.github.io/demo-aura-estetica/',
    repoUrl: 'https://github.com/N1CKGZ/demo-aura-estetica',
    repoSlug: 'N1CKGZ/demo-aura-estetica',
    stack: ['HTML estático', 'JavaScript modular', 'Catálogo JSON', 'Agenda WhatsApp'],
    highlights: [
      'Menú filtrable por categoría con precios visibles y tiempos aproximados',
      'Armado de cita multi-servicio con resumen automático por mensaje',
      'Estado de horario local y acceso directo a mapa y código QR',
    ],
    palette: [
      { name: 'Marfil cálido', hex: '#FAF6F1' },
      { name: 'Terracota suave', hex: '#A65D57' },
      { name: 'Tinta café', hex: '#1F1A17' },
    ],
    previews: {
      desktop: './previews/demo-aura-estetica-desktop.webp',
      mobile: './previews/demo-aura-estetica-mobile.webp',
      desktopAlt: 'Vista de escritorio del sitio web de Aura Estética & Nail Studio',
      mobileAlt: 'Vista móvil del sitio web de Aura Estética & Nail Studio',
    },
  },
  {
    id: 'demo-barberia-imperial',
    index: '03',
    title: 'Barbería Imperial',
    sector: 'Barbería clásica y cuidado masculino',
    category: 'estetica-barberia',
    categoryLabel: 'Estética y barbería',
    year: '2026',
    tagline: 'Cortes clásicos, degradados y ritual de barba con lista de precios y reserva rápida desde celular.',
    summary:
      'Interfaz de alto contraste orientada a consulta veloz en móvil: separa cortes, barba, paquetes combinados y productos de fijación para que el cliente elija su combinación antes de escribir por WhatsApp.',
    liveUrl: 'https://n1ckgz.github.io/demo-barberia-imperial/',
    repoUrl: 'https://github.com/N1CKGZ/demo-barberia-imperial',
    repoSlug: 'N1CKGZ/demo-barberia-imperial',
    stack: ['HTML estático', 'JavaScript modular', 'Catálogo JSON', 'Reserva WhatsApp'],
    highlights: [
      'Paquetes de corte + barba con cálculo instantáneo de total y duración',
      'Filtrado por tipo de servicio y línea de productos de cuidado',
      'Comprobante de selección listo para enviar sin llamadas telefónicas',
    ],
    palette: [
      { name: 'Obsidiana', hex: '#09090B' },
      { name: 'Latón clásico', hex: '#D4AF37' },
      { name: 'Blanco humo', hex: '#FAFAFA' },
    ],
    previews: {
      desktop: './previews/demo-barberia-imperial-desktop.webp',
      mobile: './previews/demo-barberia-imperial-mobile.webp',
      desktopAlt: 'Vista de escritorio del sitio web de Barbería Imperial',
      mobileAlt: 'Vista móvil del sitio web de Barbería Imperial',
    },
  },
  {
    id: 'demo-dulce-detalle',
    index: '04',
    title: 'Dulce Detalle Repostería',
    sector: 'Repostería casera y mesas de postres',
    category: 'gastronomia-reposteria',
    categoryLabel: 'Gastronomía y repostería',
    year: '2026',
    tagline: 'Pasteles por encargo, bento cakes y cajas de regalo con cotizador de pedido directo.',
    summary:
      'Catálogo dulce dividido entre pasteles para evento, porciones individuales y cajas listas para regalar. Permite armar una orden combinada con cantidades ajustables para cotizar entrega en punto medio o a domicilio.',
    liveUrl: 'https://n1ckgz.github.io/demo-dulce-detalle/',
    repoUrl: 'https://github.com/N1CKGZ/demo-dulce-detalle',
    repoSlug: 'N1CKGZ/demo-dulce-detalle',
    stack: ['HTML estático', 'JavaScript modular', 'Catálogo JSON', 'Cotizador WhatsApp'],
    highlights: [
      'Separación clara entre pasteles completos, individuales y cajas de regalo',
      'Carrito de cotización rápida con desglose de piezas y subtotal',
      'Horarios de fin de semana visibles y enlace directo a ubicación',
    ],
    palette: [
      { name: 'Crema batida', hex: '#FFFBF7' },
      { name: 'Frambuesa', hex: '#BE185D' },
      { name: 'Grafito cálido', hex: '#27272A' },
    ],
    previews: {
      desktop: './previews/demo-dulce-detalle-desktop.webp',
      mobile: './previews/demo-dulce-detalle-mobile.webp',
      desktopAlt: 'Vista de escritorio del sitio web de Dulce Detalle Repostería',
      mobileAlt: 'Vista móvil del sitio web de Dulce Detalle Repostería',
    },
  },
  {
    id: 'demo-fogon-editorial',
    index: '05',
    title: 'Brasa Urbana Burgers & Alitas',
    sector: 'Parrilla urbana, hamburguesas y alitas',
    category: 'gastronomia-reposteria',
    categoryLabel: 'Gastronomía y repostería',
    year: '2026',
    tagline: 'Hamburguesas al carbón, órdenes de alitas y complementos con armado de pedido nocturno.',
    summary:
      'Carta nocturna diseñada para pedidos rápidos desde teléfono: agrupa hamburguesas, alitas, boneless, complementos y bebidas con ajuste de cantidades y envío directo a cocina vía WhatsApp.',
    liveUrl: 'https://n1ckgz.github.io/demo-fogon-editorial/',
    repoUrl: 'https://github.com/N1CKGZ/demo-fogon-editorial',
    repoSlug: 'N1CKGZ/demo-fogon-editorial',
    stack: ['HTML estático', 'JavaScript modular', 'Catálogo JSON', 'Pedido WhatsApp'],
    highlights: [
      'Menú nocturno con categorías de parrilla, salsas y bebidas frías',
      'Selección de cantidades y suma automática de cuenta en vivo',
      'Horario diferenciado entre semana y viernes a domingo',
    ],
    palette: [
      { name: 'Carbón', hex: '#14110F' },
      { name: 'Brasa naranja', hex: '#D96B27' },
      { name: 'Hueso', hex: '#F4EFE6' },
    ],
    previews: {
      desktop: './previews/demo-fogon-editorial-desktop.webp',
      mobile: './previews/demo-fogon-editorial-mobile.webp',
      desktopAlt: 'Vista de escritorio del sitio web de Brasa Urbana Burgers & Alitas',
      mobileAlt: 'Vista móvil del sitio web de Brasa Urbana Burgers & Alitas',
    },
  },
];

export const FEATURED_PROJECT = PROJECTS.find((p) => p.featured) ?? PROJECTS[0];

export function getProjectById(id: string): ProjectEntry | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function getCategoryCount(category: CategoryId): number {
  if (category === 'todos') return PROJECTS.length;
  return PROJECTS.filter((p) => p.category === category).length;
}

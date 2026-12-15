export type CategoryId =
  | 'todos'
  | 'salud-optica'
  | 'estetica-barberia'
  | 'alimentos-reposteria';

export interface PaletteSwatch {
  name: string;
  hex: string;
}

export interface ProjectEntry {
  id: string;
  slug: string;
  index: string;
  shortName: string;
  title: string;
  businessTabLabel: string;
  businessType: string;
  idealFor: string;
  recommenderHeadline: string;
  operationalPain: string;
  salesBenefit: string;
  sector: string;
  category: Exclude<CategoryId, 'todos'>;
  categoryLabel: string;
  liveUrl: string;
  repoUrl: string;
  whatsappText: string;
  keyFeatures: [string, string, string];
  featureTags: [string, string, string];
  palette: PaletteSwatch[];
  previews: {
    desktop: string;
    mobile: string;
    desktopAlt: string;
    mobileAlt: string;
  };
}

export const WHATSAPP_NUMBER = '527561170294';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'salud-optica', label: 'Salud y óptica' },
  { id: 'estetica-barberia', label: 'Estética y barbería' },
  { id: 'alimentos-reposteria', label: 'Alimentos y repostería' },
];

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'aura-estetica',
    slug: 'aura-estetica',
    index: '01',
    shortName: 'Aura',
    title: 'Aura Estética & Nail Studio',
    businessTabLabel: 'Estética y uñas',
    businessType: 'estética o salón de uñas',
    idealFor: 'Ideal para salones de uñas, cabinas faciales y estudios botánicos',
    recommenderHeadline:
      'Si tienes una estética o salón de uñas, esta demo (Aura) te puede interesar.',
    operationalPain:
      'Resuelve el ida y vuelta eterno por mensajes preguntando cuánto dura cada técnica, si conviene Rubber Base o Gel Estructural y a qué hora desocupan cabina.',
    salesBenefit:
      'Convierte consultas sueltas en citas combinadas de mayor ticket: la clienta arma su sesión, ve su hora exacta de salida y llega con sus cuidados previos resueltos.',
    sector: 'Estética, uñas y ritual botánico',
    category: 'estetica-barberia',
    categoryLabel: 'Estética y barbería',
    liveUrl: 'https://n1ckgz.github.io/demo-aura-estetica/',
    repoUrl: 'https://github.com/N1CKGZ/demo-aura-estetica',
    whatsappText:
      'Hola, tengo una estética o salón de uñas y vi la demo de Aura. Me interesa cotizar una página web similar para mi negocio.',
    keyFeatures: [
      'Armador de sesión combinada que suma minutos totales, hora exacta de salida y aplica 10 % de ahorro automático.',
      'Comparador visual de técnicas de uñas (Manicura Rusa, Rubber Base, Gel Estructural y Soft Gel) para evitar dudas antes de agendar.',
      'Agenda inteligente que valida duración real contra horario de cierre, incluye checklist previo y archivo .ics para calendario.',
    ],
    featureTags: [
      'Armador de sesión (−10 %)',
      'Comparador de técnicas',
      'Agenda con cierre y .ics',
    ],
    palette: [
      { name: 'Alabastro', hex: '#F4F5F0' },
      { name: 'Ciprés', hex: '#1A2B24' },
      { name: 'Salvia', hex: '#4A6B5D' },
      { name: 'Higo', hex: '#6E3F4B' },
    ],
    previews: {
      desktop: './previews/aura-estetica-desktop.webp',
      mobile: './previews/aura-estetica-mobile.webp',
      desktopAlt:
        'Vista de escritorio de Aura Estética mostrando portada botánica, servicios de uñas y armador de sesión',
      mobileAlt:
        'Vista móvil de Aura Estética adaptada a pantalla vertical de teléfono',
    },
  },
  {
    id: 'barberia-imperial',
    slug: 'barberia-imperial',
    index: '02',
    shortName: 'Imperial',
    title: 'Barbería Imperial',
    businessTabLabel: 'Barbería',
    businessType: 'barbería',
    idealFor: 'Ideal para barberías con varias sillas, citas por barbero y clientes recurrentes',
    recommenderHeadline:
      'Si tienes una barbería, esta demo (Imperial) te puede interesar.',
    operationalPain:
      'Elimina los empalmes de sillas cuando cada cliente pide un barbero distinto y ahorra tiempo explicando qué degradado conviene según remolinos o tipo de cabello.',
    salesBenefit:
      'Llena huecos entre semana por silla individual y convierte visitas esporádicas en ingresos fijos mediante membresía mensual calculada al momento.',
    sector: 'Barbería clásica y afeitado tradicional',
    category: 'estetica-barberia',
    categoryLabel: 'Estética y barbería',
    liveUrl: 'https://n1ckgz.github.io/demo-barberia-imperial/',
    repoUrl: 'https://github.com/N1CKGZ/demo-barberia-imperial',
    whatsappText:
      'Hola, tengo una barbería y vi la demo de Imperial. Me interesa cotizar una página web así para mi negocio.',
    keyFeatures: [
      'Disponibilidad independiente por barbero y silla (Silla 01, 02 y 03) para reservar sin empalmes.',
      'Guía interactiva de corte según tipo de cabello que precarga automáticamente la nota técnica para el barbero.',
      'Calculadora de membresía mensual de silla para clientes recurrentes, con resumen listo y descarga .ics.',
    ],
    featureTags: [
      'Agenda por Silla 01/02/03',
      'Guía de corte con nota',
      'Calculadora de membresía',
    ],
    palette: [
      { name: 'Nogal', hex: '#171614' },
      { name: 'Pergamino', hex: '#EFECE6' },
      { name: 'Sangre de buey', hex: '#8C2D23' },
      { name: 'Arena', hex: '#C8B79F' },
    ],
    previews: {
      desktop: './previews/barberia-imperial-desktop.webp',
      mobile: './previews/barberia-imperial-mobile.webp',
      desktopAlt:
        'Vista de escritorio de Barbería Imperial con menú de cortes, sillas disponibles y agenda clásica',
      mobileAlt:
        'Vista móvil de Barbería Imperial optimizada para reservar desde teléfono',
    },
  },
  {
    id: 'dulce-detalle',
    slug: 'dulce-detalle',
    index: '03',
    shortName: 'Dulce Detalle',
    title: 'Dulce Detalle Repostería',
    businessTabLabel: 'Repostería',
    businessType: 'repostería o pastelería',
    idealFor: 'Ideal para pastelerías sobre pedido, obradores de temporada y mesas de postres',
    recommenderHeadline:
      'Si tienes una repostería o pastelería, esta demo (Dulce Detalle) te puede interesar.',
    operationalPain:
      'Termina con cotizaciones manuales repetitivas a medianoche, pedidos de último minuto imposibles de hornear y confusiones con la dedicatoria o el anticipo.',
    salesBenefit:
      'El cliente cotiza su pastel por número de invitados, respeta tus tiempos reales de horno y envía su comprobante con el anticipo del 50 % ya calculado.',
    sector: 'Obrador de pastelería y repostería de temporada',
    category: 'alimentos-reposteria',
    categoryLabel: 'Alimentos y repostería',
    liveUrl: 'https://n1ckgz.github.io/demo-dulce-detalle/',
    repoUrl: 'https://github.com/N1CKGZ/demo-dulce-detalle',
    whatsappText:
      'Hola, tengo una repostería o pastelería y vi la demo de Dulce Detalle. Quiero cotizar una página web así para mi negocio.',
    keyFeatures: [
      'Cotizador interactivo de pastel a medida por invitados: diámetro, pisos, bizcocho, relleno y vista previa de dedicatoria en vivo.',
      'Calendario inteligente con reglas de anticipación de horno (Hoy, +48 h y +72 h) para evitar encargos fuera de tiempo.',
      'Cálculo automático de anticipo del 50 % con comprobante estructurado de pedido listo para confirmar por WhatsApp.',
    ],
    featureTags: [
      'Cotizador de pastel en vivo',
      'Anticipación Hoy/+48 h/+72 h',
      'Anticipo 50 % automático',
    ],
    palette: [
      { name: 'Lino', hex: '#F4F3EF' },
      { name: 'Cacao', hex: '#261C17' },
      { name: 'Higo', hex: '#6B2737' },
      { name: 'Pistache', hex: '#4E6248' },
    ],
    previews: {
      desktop: './previews/dulce-detalle-desktop.webp',
      mobile: './previews/dulce-detalle-mobile.webp',
      desktopAlt:
        'Vista de escritorio de Dulce Detalle Repostería mostrando catálogo de pasteles y cotizador por invitados',
      mobileAlt:
        'Vista móvil de Dulce Detalle Repostería para armar pedidos desde celular',
    },
  },
  {
    id: 'fogon-editorial',
    slug: 'fogon-editorial',
    index: '04',
    shortName: 'Brasa Urbana',
    title: 'Brasa Urbana Burgers & Alitas',
    businessTabLabel: 'Restaurante y cocina',
    businessType: 'restaurante, hamburguesería o cocina urbana',
    idealFor: 'Ideal para hamburgueserías, cocinas nocturnas y restaurantes con entrega directa',
    recommenderHeadline:
      'Si tienes un restaurante, hamburguesería o cocina urbana, esta demo (Brasa Urbana) te puede interesar.',
    operationalPain:
      'Reduce la dependencia de aplicaciones que cobran hasta 30 % de comisión y ordena comandas grupales llenas de cambios en término de carne, salsas y extras.',
    salesBenefit:
      'Recibe pedidos claros directo en cocina sin comisiones, eleva el ticket promedio con meta visible de envío gratis y facilita cuentas compartidas para grupos.',
    sector: 'Hamburguesería al carbón y cocina de fuego',
    category: 'alimentos-reposteria',
    categoryLabel: 'Alimentos y repostería',
    liveUrl: 'https://n1ckgz.github.io/demo-fogon-editorial/',
    repoUrl: 'https://github.com/N1CKGZ/demo-fogon-editorial',
    whatsappText:
      'Hola, tengo un restaurante o cocina urbana y vi la demo de Brasa Urbana. Me interesa cotizar una página web así para recibir pedidos directos.',
    keyFeatures: [
      'Comanda directa sin comisiones de apps con personalizador de término de carne, salsas y extras por platillo.',
      'Estimador de envío por zona con barra de progreso hacia envío gratis para incentivar pedidos más altos.',
      'Divisor de cuenta integrado para grupos de 2 a 8 personas con resumen listo para compartir por WhatsApp.',
    ],
    featureTags: [
      'Comanda sin comisiones',
      'Meta de envío gratis',
      'Divisor de cuenta (2–8)',
    ],
    palette: [
      { name: 'Papel carnicero', hex: '#F1F0EC' },
      { name: 'Carbón', hex: '#1A1918' },
      { name: 'Morita', hex: '#A62C21' },
      { name: 'Maíz', hex: '#B37A1E' },
    ],
    previews: {
      desktop: './previews/fogon-editorial-desktop.webp',
      mobile: './previews/fogon-editorial-mobile.webp',
      desktopAlt:
        'Vista de escritorio de Brasa Urbana mostrando menú al carbón, personalizador y comanda directa',
      mobileAlt:
        'Vista móvil de Brasa Urbana pensada para pedir rápido desde celular',
    },
  },
  {
    id: 'optica-solano',
    slug: 'optica-solano',
    index: '05',
    shortName: 'Óptica Solano',
    title: 'Óptica Solano',
    businessTabLabel: 'Óptica o clínica',
    businessType: 'óptica, clínica o estudio especializado',
    idealFor: 'Ideal para ópticas independientes, consultorios y estudios técnicos con cita previa',
    recommenderHeadline:
      'Si tienes una óptica, clínica o estudio especializado, esta demo (Óptica Solano) te puede interesar.',
    operationalPain:
      'Resuelve la dificultad de explicar diferencias técnicas de micas, calibres y servicios clínicos en redes sociales, donde el valor del especialista suele perderse.',
    salesBenefit:
      'Posiciona tu práctica con autoridad visual, educa al paciente con simuladores técnicos claros y convierte visitas en exámenes clínicos agendados sin errores de horario.',
    sector: 'Anteojería de taller y optometría clínica',
    category: 'salud-optica',
    categoryLabel: 'Salud y óptica',
    liveUrl: 'https://n1ckgz.github.io/demo-optica-solano/',
    repoUrl: 'https://github.com/N1CKGZ/demo-optica-solano',
    whatsappText:
      'Hola, tengo una óptica, clínica o estudio especializado y vi la demo de Óptica Solano. Me interesa cotizar una página web así para mi negocio.',
    keyFeatures: [
      'Ficha técnica por armazón con esquema SVG de calibres y simulador interactivo de micas, espesores y tintes.',
      'Vista dual Galería Editorial e Índice Técnico con vista fotográfica flotante para comparar piezas al instante.',
      'Agenda clínica de 7 días que calcula automáticamente la duración frente al cierre y genera archivo .ics.',
    ],
    featureTags: [
      'Esquema SVG + simulador micas',
      'Galería e Índice Técnico',
      'Agenda clínica 7 días + .ics',
    ],
    palette: [
      { name: 'Papel calizo', hex: '#F3F2EF' },
      { name: 'Pizarra óptica', hex: '#121E24' },
      { name: 'Cobalto estudio', hex: '#1B49C4' },
      { name: 'Vidrio botella', hex: '#1E4D3B' },
    ],
    previews: {
      desktop: './previews/optica-solano-desktop.webp',
      mobile: './previews/optica-solano-mobile.webp',
      desktopAlt:
        'Vista de escritorio de Óptica Solano mostrando catálogo de armazones, simulador de micas y agenda clínica',
      mobileAlt:
        'Vista móvil de Óptica Solano adaptada a pantalla vertical de teléfono',
    },
  },
];

export const DEFAULT_BUSINESS_PROJECT = PROJECTS[0];

export function getProjectById(id: string): ProjectEntry | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function getCategoryCount(category: CategoryId): number {
  if (category === 'todos') return PROJECTS.length;
  return PROJECTS.filter((p) => p.category === category).length;
}

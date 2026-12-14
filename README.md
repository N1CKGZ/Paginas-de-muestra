# Páginas de Muestra · Archivo Web

Portafolio interactivo y archivo vivo de sitios web publicados bajo [`N1CKGZ`](https://github.com/N1CKGZ).

**Sitio publicado:** [https://n1ckgz.github.io/Paginas-de-muestra/](https://n1ckgz.github.io/Paginas-de-muestra/)

## Sitios incluidos

1. **Óptica Solano** — [En vivo](https://n1ckgz.github.io/demo-optica-solano/) · [Repositorio](https://github.com/N1CKGZ/demo-optica-solano)
2. **Aura Estética & Nail Studio** — [En vivo](https://n1ckgz.github.io/demo-aura-estetica/) · [Repositorio](https://github.com/N1CKGZ/demo-aura-estetica)
3. **Barbería Imperial** — [En vivo](https://n1ckgz.github.io/demo-barberia-imperial/) · [Repositorio](https://github.com/N1CKGZ/demo-barberia-imperial)
4. **Dulce Detalle Repostería** — [En vivo](https://n1ckgz.github.io/demo-dulce-detalle/) · [Repositorio](https://github.com/N1CKGZ/demo-dulce-detalle)
5. **Brasa Urbana Burgers & Alitas** — [En vivo](https://n1ckgz.github.io/demo-fogon-editorial/) · [Repositorio](https://github.com/N1CKGZ/demo-fogon-editorial)

## Desarrollo local

```bash
npm install
npm run dev
```

Para compilar a producción y previsualizar el paquete final:

```bash
npm run build
npm run preview
```

## Cómo agregar un nuevo sitio (6.º, 7.º, etc.)

1. **Guarda las capturas optimizadas en WebP** dentro de `public/previews/`:
   - `mi-nuevo-sitio-desktop.webp` (`1440×900`)
   - `mi-nuevo-sitio-mobile.webp` (`540×1168`, relación `390×844`)
   *(Si el repositorio existe en local, puedes añadirlo al arreglo `SITES` en `scripts/capture-previews.py` y ejecutar `npm run capture`.)*

2. **Registra el sitio en `src/data/projects.ts`**:
   Agrega un nuevo objeto dentro del arreglo `PROJECTS` siguiendo la interfaz `ProjectEntry`:

   ```ts
   {
     id: 'demo-nuevo-proyecto',
     index: '06',
     title: 'Nombre del Negocio',
     sector: 'Giro breve del proyecto',
     category: 'gastronomia-reposteria', // o crea una nueva en CATEGORIES
     categoryLabel: 'Gastronomía y repostería',
     year: '2026',
     tagline: 'Descripción corta y concreta del sitio.',
     summary: 'Resumen técnico y funcional.',
     liveUrl: 'https://n1ckgz.github.io/demo-nuevo-proyecto/',
     repoUrl: 'https://github.com/N1CKGZ/demo-nuevo-proyecto',
     repoSlug: 'N1CKGZ/demo-nuevo-proyecto',
     stack: ['Vite', 'TypeScript', 'CSS por capas'],
     highlights: ['Punto clave 1', 'Punto clave 2'],
     palette: [
       { name: 'Papel', hex: '#F5F4EF' },
       { name: 'Tinta', hex: '#161615' },
     ],
     previews: {
       desktop: './previews/demo-nuevo-proyecto-desktop.webp',
       mobile: './previews/demo-nuevo-proyecto-mobile.webp',
       desktopAlt: 'Vista de escritorio de Nombre del Negocio',
       mobileAlt: 'Vista móvil de Nombre del Negocio',
     },
   }
   ```

   El contador en la cabecera (`06 sitios publicados`), los filtros por categoría, la vista de exhibición, el índice tabular y el inspector interactivo se actualizan automáticamente.

3. **Compila y republica en GitHub Pages (`gh-pages`)**:

   ```bash
   npm run build
   touch dist/.nojekyll
   git add -A && git commit -m "Agrega nuevo sitio al archivo"
   git push origin main
   ```

   Luego publica el contenido de `dist/` en la rama `gh-pages`:

   ```bash
   git subtree split --prefix dist -b gh-pages-deploy
   git push -f origin gh-pages-deploy:gh-pages
   git branch -D gh-pages-deploy
   ```

   *(O bien crea un commit limpio sobre la rama huérfana `gh-pages` con los archivos de `dist/` y `.nojekyll`.)*

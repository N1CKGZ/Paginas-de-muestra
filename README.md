# Páginas de Muestra · Panel de Demos para Negocios

Panel comercial interactivo con cinco sitios web en vivo, diseñados a la medida para distintos giros de negocio bajo [`N1CKGZ`](https://github.com/N1CKGZ).

**Sitio publicado:** [https://n1ckgz.github.io/Paginas-de-muestra/](https://n1ckgz.github.io/Paginas-de-muestra/)

## Qué incluye este panel

- **Selector interactivo por tipo de negocio (`#por-negocio`)**: Permite elegir entre *Estética y uñas*, *Barbería*, *Repostería*, *Restaurante y cocina* y *Óptica o clínica* para ver qué demo resuelve mejor su operación diaria, sus tres herramientas interactivas principales, capturas reales en escritorio y móvil, y acceso directo a prueba en vivo o cotización por WhatsApp.
- **Catálogo comercial filtrable (`#catalogo`)**: Vista de *Exhibición* e *Índice* comparativo con filtros por rubro mediante GSAP `Flip`, etiqueta *Ideal para…*, resumen comercial y tres funciones clave por proyecto.
- **Inspector interactivo integrado**: Modal accesible (`role="dialog"`, trampa de foco y cierre con `Escape`) para probar cualquier demo en escritorio o móvil, alternar entre sitio en vivo (`<iframe>`) y captura fiel en WebP, o iniciar una cotización directa para una página similar.
- **Alcance transparente (`#alcance`)**: Listado tipográfico de lo que recibe un negocio al contratar un sitio web a la medida.

## Demos publicadas en vivo

1. **Aura Estética & Nail Studio** — [En vivo](https://n1ckgz.github.io/demo-aura-estetica/) · [Repositorio](https://github.com/N1CKGZ/demo-aura-estetica)
2. **Barbería Imperial** — [En vivo](https://n1ckgz.github.io/demo-barberia-imperial/) · [Repositorio](https://github.com/N1CKGZ/demo-barberia-imperial)
3. **Dulce Detalle Repostería** — [En vivo](https://n1ckgz.github.io/demo-dulce-detalle/) · [Repositorio](https://github.com/N1CKGZ/demo-dulce-detalle)
4. **Brasa Urbana Burgers & Alitas** — [En vivo](https://n1ckgz.github.io/demo-fogon-editorial/) · [Repositorio](https://github.com/N1CKGZ/demo-fogon-editorial)
5. **Óptica Solano** — [En vivo](https://n1ckgz.github.io/demo-optica-solano/) · [Repositorio](https://github.com/N1CKGZ/demo-optica-solano)

## Desarrollo local y capturas

```bash
npm install
npm run dev
```

Para actualizar las 10 capturas WebP (`1440×900` escritorio y `540×1168` móvil) a partir de los directorios `dist/` locales de las 5 demos:

```bash
npm run capture
```

Para compilar a producción y verificar el paquete final:

```bash
npm run build
npm run preview
```

## Publicación en GitHub Pages (`gh-pages`)

El archivo `vite.config.ts` mantiene `base: './'` para que todas las rutas de estilos, scripts y capturas `./previews/*.webp` funcionen bajo `/Paginas-de-muestra/`. El contenido compilado en `dist/` (junto con `.nojekyll`) se publica en la rama huérfana `gh-pages`.

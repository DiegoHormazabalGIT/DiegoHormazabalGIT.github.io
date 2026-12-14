# Diego Hormazábal · Portfolio

Portfolio de **QA Automation**: Playwright (TypeScript y Python), Selenium, API testing y testing de funciones con IA.

🌐 https://diegohormazabalgit.github.io

![Tests del sitio](https://github.com/DiegoHormazabalGIT/DiegoHormazabalGIT.github.io/actions/workflows/tests.yml/badge.svg)

## Estructura

```
index.html        Portfolio: automation, IA, hoja de ruta y contacto
qa/index.html     Redirige a / (enlaces antiguos)
assets/           Estilos y favicon
tests/            Suite de Playwright
```

HTML y CSS sin frameworks ni build: GitHub Pages publica la rama `main` tal cual.

## El sitio se prueba solo

Cada push y cada pull request corre una suite de Playwright en GitHub Actions, en escritorio y en móvil (Pixel 7):

| Prueba | Qué verifica |
| --- | --- |
| Carga | Cada página responde 200, tiene título, un solo `h1` y ningún error de consola propio |
| Enlaces | Todos los enlaces internos responden 200 y cada ancla `#` apunta a una sección real |
| Accesibilidad | Sin violaciones WCAG 2 A/AA serias o críticas (axe-core) |
| Responsive | Sin scroll horizontal |
| Navegación | /qa/ redirige a la portada y el menú lleva a Automation e IA |
| Hoja de ruta | Cada tema tiene un estado válido y el contador «N de 8» coincide con los logrados |
| Contacto | El email de contacto es válido y visible |

El reporte HTML queda como artefacto de cada ejecución.

## Correr localmente

```bash
npm install
npx playwright install chromium
npm test          # levanta un servidor en :4173 y corre la suite
npm run serve     # solo el sitio, en http://localhost:4173
```

## Marcar un tema de la hoja de ruta como logrado

En `index.html`, en el `<li>` del tema: cambia `data-estado="en-curso"` (o `pendiente`) por `logrado`, la clase y el texto de `.estado` a `logrado` / `Logrado`, y sube el contador «N de 8». Los tests fallan si el contador no calza.

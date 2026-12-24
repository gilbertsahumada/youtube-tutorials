# IA en Producción: recursos de los videos

Prompts, skills y ejemplos que acompañan los videos del canal **IA en Producción** ([@gilbertsahumada](https://www.youtube.com/@gilbertsahumada)). La idea de fondo: construir con IA **con criterio de ingeniería**, no tirándole prompts a ciegas.

Recursos en español para desarrolladores de software que quieren usar IA en su trabajo y construir aplicaciones con IA.

## Cómo está organizado

**Una carpeta por tema.** Cada una tiene su `README.md` (el compañero escrito del video) y, cuando aplica, sus `skills/` (comandos reutilizables) y `ejemplos/`. El video conceptual y la demo práctica de Company Brain comparten una sola carpeta y guía.

```
videos/
  arquitectura-minima-3-capas/   → el modelo de 3 capas + prompts de refactor
  codex-de-0-a-pro/              → setup, permisos, AGENTS.md y prompts
  spec-driven-development/       → las 5 preguntas + skills scope/exec/prove/audit/ship
  creando-skills/                → anatomía de un SKILL.md, las 4 preguntas y cómo probarlo
  harness-engineering/            → demo comparativa sin harness y con harness
  loop-engineering/               → un loop que arregla una feature y se detiene solo
  graph-engineering/              → un grafo de loops que se refutan entre sí, con ancla externa
  company-brain/                  → proyectos: sincronizar correos → propuestas → aprobar issues
  pi/                             → introducción a Pi, skills, extensiones y repository onboarding
  pi-pr-evidence/                 → revisión read-only de Pull Requests con Pi y GitHub Actions
  cloudflare-workers/             → acortador TypeScript con Wrangler, Hono y D1
  jev/                            → TypeScript, terminal interactiva y lote de 100 reportes
  jev-primitivas/                  → ejemplos de Choice, Score, Noul y Box
  backend-practico/                → 10 prompts en inglés para revisar tu backend, en dos videos
  whaticket/                       → API REST de Whaticket: token, cURL y envío desde Node
```

## Videos

| N.º | Video | Carpeta | Qué te llevas | URL del video |
|---|---|---|---|---|
| 1 | La mejor arquitectura para vibecoding: 3 capas | [`videos/arquitectura-minima-3-capas`](videos/arquitectura-minima-3-capas) | El modelo de 3 capas y los prompts para ordenar una app vibecodeada | Por agregar |
| 2 | Cómo uso OpenAI Codex de 0 a Pro | [`videos/codex-de-0-a-pro`](videos/codex-de-0-a-pro) | `config.toml`, permisos, `AGENTS.md` y los 4 prompts del workflow | Por agregar |
| 3 | Spec-Driven Development sin ceremonia | [`videos/spec-driven-development`](videos/spec-driven-development) | Las 5 preguntas, la plantilla y los skills `scope · exec · prove · audit · ship` | Por agregar |
| 4 | Cómo crear un Skill (que sí se activa) | [`videos/creando-skills`](videos/creando-skills) | La anatomía de un `SKILL.md`, las 4 preguntas antes de escribirlo, la plantilla y cómo probarlo | Por agregar |
| 5 | Harness engineering con Claude Code y Codex | [`videos/harness-engineering`](videos/harness-engineering) | Una demo reproducible de contexto, especificación, scripts y feedback ejecutable | Por agregar |
| 6 | Loop Engineering: deja de escribir prompts | [`videos/loop-engineering`](videos/loop-engineering) | Un loop real con memoria en disco y condición de parada verificable | Por agregar |
| 7 | Qué es Graph Engineering (y cuándo NO usarlo) | [`videos/graph-engineering`](videos/graph-engineering) | Un workflow real con lentes en paralelo, verificación adversarial y anclas externas | Por agregar |
| 8 | Qué es un Company Brain y cómo puedes construirlo | [`videos/company-brain`](videos/company-brain) | El concepto, sus nueve enfoques y cómo elegir por dónde empezar | [Ver video](https://youtu.be/uB21nWjsx50) |
| 9 | Company Brain: del correo a una decisión | [`videos/company-brain`](videos/company-brain) | Proyectos y filtros locales, Gmail y GitHub reales, propuestas con revisión humana | Por agregar |
| 10 | Pi: skills, extensiones y repository onboarding | [`videos/pi`](videos/pi) | La introducción básica a Pi y un onboarding local por rol | [Ver video](https://youtu.be/fvXWPim2RzM) |
| 11 | Revisión de Pull Requests con Pi | [`videos/pi-pr-evidence`](videos/pi-pr-evidence) | Un reviewer read-only que publica comentarios desde GitHub Actions | Por agregar |
| 12 | Cloudflare Workers en la práctica | [`videos/cloudflare-workers`](videos/cloudflare-workers) | Un acortador en TypeScript, desde el Worker hasta Hono, D1 y el despliegue con Wrangler | Por agregar |
| 13 | Qué es Jev: decisiones dentro de tu aplicación | [`videos/jev`](videos/jev) | Demo TypeScript con casos manuales, 100 reportes, métricas y presentación visual | Por agregar |
| 14 | Primitivas de Jev: Choice, Score, Noul y Box | [`videos/jev-primitivas`](videos/jev-primitivas) | Solicitudes de texto e imagen para explorar las primitivas | Por agregar |
| 15 | 5 decisiones para construir una API confiable | [`videos/backend-practico`](videos/backend-practico) | Prompts en inglés para revisar idempotencia, errores, JWT, versionado y documentación | Por agregar |
| 16 | Por qué tu backend se vuelve lento y devuelve datos incorrectos | [`videos/backend-practico`](videos/backend-practico) | Prompts en inglés para revisar paginación, N+1, caché, rate limiting y consistencia | Por agregar |
| 17 | API de WhatsApp para desarrolladores con Whaticket | [`videos/whaticket`](videos/whaticket) | Token, permisos, envíos con cURL (varios contactos, imagen y departamento) y el mismo envío desde Node | Por agregar |

> La numeración sigue el orden del índice, no necesariamente el de publicación. Los enlaces pendientes se completarán después.

## Cómo reproducir una demo

Todas se reproducen igual: clonas, entras a la carpeta del video y sigues su `README.md`. Cada demo documenta sus propios requisitos y dependencias.

```bash
git clone https://github.com/gilbertsahumada/youtube-tutorials.git
cd youtube-tutorials/videos/<carpeta-del-video>
```

Las demos basadas en scripts requieren **Node.js 20 o superior** y **Bash** (macOS, Linux o WSL; los scripts no corren en Windows nativo). Cada video indica si necesita Claude Code, Codex o Pi. Company Brain requiere Node.js 22.13 o superior. La demo de Cloudflare Workers requiere Node.js 22 o 24 actualizado. Jev requiere Node.js 22.19 o superior. Whaticket requiere Node.js 20.6 o superior.

Demos con recorrido ejecutable, y qué hace cada una:

| Demo | Qué corres | Qué obtienes |
|---|---|---|
| [`harness-engineering`](videos/harness-engineering) | el mismo mensaje dos veces, con y sin harness | un evaluador independiente puntúa las dos: sin harness el marcador no se mueve, con harness `6/6` |
| [`loop-engineering`](videos/loop-engineering) | `node loop-fix.mjs` | un loop que arregla una feature vuelta a vuelta y se detiene solo |
| [`graph-engineering`](videos/graph-engineering) | `node review-graph.mjs` | lentes en paralelo, verificación adversarial y ancla externa |
| [`company-brain`](videos/company-brain) | `npm start` desde `demo/` y el recorrido en la interfaz | configura proyectos y participantes, sincroniza Gmail y aprueba propuestas para crear o actualizar issues; seguimiento automático opcional |
| [`cloudflare-workers`](videos/cloudflare-workers) | configurar D1 y ejecutar `npm run dev` desde `demo/` | crear enlaces cortos con una API TypeScript y desplegarla con Wrangler |
| [`jev`](videos/jev) | `npm ci` y `npm start` desde `demo/` | inspeccionar solicitudes, enviar casos y medir un lote de 100 reportes con concurrencia limitada |
| [`whaticket`](videos/whaticket) | `node --env-file=.env send.mjs`, o `npm run me`, `npm run send` y `npm run reply` desde `demo/` | comprobar el token y enviar o responder un WhatsApp con la API REST de Whaticket |

Los números que verás publicados salen de ejecuciones registradas y están marcados como tales. La generación es probabilística: **tu corrida dará algo distinto**, y esa es justamente la razón de que cada demo traiga su propio evaluador.

## Una nota sobre el idioma

Las guías están en español para que lo entiendas rápido, pero los modelos suelen rendir mejor en inglés (están entrenados mayormente en inglés). Si quieres exprimir mejores resultados, traduce los prompts, los skills y tus specs a inglés. Funciona igual en español, así que es cosa de cada uno.

## Formación en preparación

Estoy preparando una formación en español de **IA aplicada para desarrolladores de software**, dirigida a personas que ya programan y quieren usar IA en su trabajo y construir aplicaciones con IA para llevarlas a producción.

[Apúntate a la lista de espera](https://academia.gilbertsahumada.com/?utm_source=github&utm_medium=referral&utm_campaign=academia_lista_espera&utm_content=repositorio_tutoriales) para recibir los detalles de la primera edición.

## Licencia

MIT

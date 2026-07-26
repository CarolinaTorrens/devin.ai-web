# devin.ai-web — Mis gastos

App web minimalista para registrar gastos diarios, semanales y mensuales. **Sin base de datos ni
backend**: los datos se guardan en el `localStorage` del navegador y se pueden exportar/importar
como JSON (o exportar a CSV) para respaldarlos.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- Vitest + React Testing Library (con cobertura vía `@vitest/coverage-v8`)

Requiere Node.js 22.13+ o 24+.

## Scripts

| Comando            | Descripción                              |
| ------------------ | ---------------------------------------- |
| `npm run dev`      | Servidor de desarrollo                   |
| `npm run build`    | Typecheck + build de producción (`dist/`)|
| `npm run preview`  | Sirve el build de producción             |
| `npm test`         | Tests unitarios                          |
| `npm run coverage` | Tests con informe de cobertura           |
| `npm run lint`     | ESLint                                   |
| `npm run typecheck`| TypeScript sin emitir                    |

## Funcionalidad

- Añadir, editar y eliminar gastos (importe, categoría, fecha y nota).
- Vistas **Diario / Semanal / Mensual** con navegación al periodo anterior o siguiente.
- Total del periodo, número de gastos, media por día y desglose por categoría.
- **Ajustes**: elegir la moneda (EUR, USD, GBP, MXN, ARS, COP, CLP, PEN, BRL, JPY) y crear o borrar
  categorías. Incluye **Ahorro** de serie. Una categoría con gastos no se puede borrar.
- Export a JSON/CSV e import desde JSON (las entradas inválidas se descartan).

## Estructura

```
src/
  lib/        lógica pura: fechas, agregaciones, persistencia, categorías, monedas, CSV, descargas
  hooks/      useExpenses y useSettings (estado + localStorage)
  components/ UI (formulario, listado, resumen, desglose, ajustes, export/import)
  App.tsx     composición y estado de periodo
```

Claves de `localStorage`: `mis-gastos:v1` (gastos) y `mis-gastos:settings:v1` (moneda y categorías).

La lógica de dominio vive en `src/lib` sin dependencias de React, por lo que se puede testear de
forma aislada.

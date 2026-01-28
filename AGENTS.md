# Repository Guidelines

## Project Structure & Module Organization
- `src/app/` contains the Next.js App Router entry points, including `layout.tsx`, `page.tsx`, and global styles in `globals.css`.
- `public/` holds static assets served at the site root (for example, `/next.svg`).
- Configuration lives at the repo root: `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, and `postcss.config.mjs`.

## Build, Test, and Development Commands
- `npm run dev` starts the local Next.js dev server at `http://localhost:3000`.
- `npm run build` creates a production build.
- `npm run start` serves the production build locally after `build`.
- `npm run lint` runs ESLint with the Next.js config.

## Coding Style & Naming Conventions
- Use TypeScript + React (`.tsx`) in `src/app/` with 2-space indentation and double quotes, matching existing files.
- Prefer functional components and keep component names in `PascalCase`.
- Tailwind CSS utility classes are used for styling; keep class lists readable and grouped by layout/typography/color.

## Testing Guidelines
- No test runner is configured yet. If you add tests, include a script in `package.json` (for example, `test`) and document the runner used.
- Prefer colocating tests near the modules they cover (example: `src/app/__tests__/page.test.tsx`) and use `*.test.ts(x)` naming.

## Commit & Pull Request Guidelines
- Git history is minimal (initial commit only), so no strict convention is established. Use short, imperative commit summaries (example: "Add map marker component").
- PRs should describe the change, link relevant issues, and include UI screenshots when altering layouts or styling.

## Configuration Tips
- Environment variables should go in `.env.local` and never be committed. Document any required variables in `README.md`.

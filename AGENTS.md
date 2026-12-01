# figma-make-app

React + Vite + Tailwind CSS project running inside Figma Make.

## Development Server

A Vite development server is **already running** on `$PORT` (default 8443). You don't need to start it manually.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This is the canonical project structure. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into the `#root` element
- `src/App.tsx` - Primary application component and the usual starting point for UI work
- `src/index.css` - Global CSS entrypoint and Tailwind CSS v4 import
- `index.html` - Vite HTML shell containing the `#root` element and loading `src/main.tsx`
- `package.json` - Project dependencies and the Vite build, development, preview, and formatting scripts
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and Figma Make plugins plus the `@` alias for `src`
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`src/main.tsx` imports `src/index.css`, so global font wiring belongs in `src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.

## Mandatory Verification Workflow (파일 기반 필수 검수 워크플로우)

Every code generation, modification, bug fix, or skill-triggered task MUST follow `.agents/rules/verification-workflow.md` and persist its requirement checklist and verification evidence to `.agents/verification-state.md` (never rely on memory alone):

1. **Record before coding**: Break the user request into atomic `[ ]` items and write them to `.agents/verification-state.md`.
2. **Implement**: Complete every item in the checklist.
3. **Cross-verify from disk**: Re-read `.agents/verification-state.md`, verify every single item against actual modified files and `npm.cmd run build` (0 errors), and confirm Shingu-gil core invariants (Supabase carpool sync, date filtering, cross-device login) are intact. If even 1 item is missing or failing, fix it and re-verify before replying.
4. **Update evidence & finish**: Mark all items `[x]` with concrete verification evidence in `.agents/verification-state.md` before reporting completion to the user.

## Context-Aware Code Modification Guard (다중 파일 무결성 규칙)

Every code modification, refactoring, or feature implementation MUST also follow `.agents/rules/modification-guard.md`:

1. **Impact Analysis First**: Identify all dependent files, imports, types, API endpoints, and DB schemas before editing.
2. **Zero-Omission Principle**: Update all call sites, UI components, types, and utilities synchronously when any signature, state, or schema changes.
3. **Post-Change Verification Protocol**: End every code-modification response with a `[Modification Impact Check]` block (`Modified Files`, `Checked Dependencies`, `Omission Risk Check`).
4. **Proactive Clarification**: Stop and ask if scope is ambiguous or affects unrevealed files.

# Digi-DLE

**Digital Dynamic Learning Environment (Digi-DLE)** is a browser-based visual application builder designed to help learners construct digital learning artefacts through a component-based editing environment.

---

# Architecture Overview

Digi-DLE is built around a unidirectional state model using React and Zustand.

The current MVP focuses on:

- Component creation
- Canvas rendering
- Component selection
- Inspector-based editing
- Property management

The longer-term architecture introduces a **Learner Workspace Manager** that supports:

- Save and restore
- Version history
- Submission management
- Cloud synchronisation
- Canvas LMS integration via LTI

<p align="center">
  <img
    src="docs/architecture/visuals/Digi-DLE Arch Model.png"
    altnt Roadmap

The roadmap shows the planned evolution from the current visual editor MVP into a complete learning platform.

## MVP 1 – Core Editor
- Component Registry
- Component Dock
- Zustand Store
- Canvas
- Inspector

## MVP 2 – Workspace Persistence
- Save workspace
- Load workspace
- JSON import/export

## MVP 3 – Version Management
- Snapshots
- Version history
- Restore previous versions

## MVP 4 – Submission Framework
- Submission records
- Submission status
- Assessment workflows

## MVP 5 – Cloud & LMS Integration
- Cloud storage
- Cross-device access
- Canvas LMS integration
- LTI launch and submission

<p align="center">
  <img
    src="docs/architecture/visuals/DLE-Concept.png"
    altrchitecture

The current implementation follows this workflow:

```text
Component Registry
        ↓
Component Dock
        ↓
Zustand Store
        ↓
Canvas
        ↓
Inspector


# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

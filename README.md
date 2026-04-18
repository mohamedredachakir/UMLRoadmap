# UML Learning Roadmap

Interactive UML 2.5 learning platform built with React, inspired by roadmap.sh. Master UML diagrams with guided learning paths, progress tracking, and hands-on practice tools.

## Features

- **Interactive Roadmap**: Visual node-based learning paths using React Flow.
- **14 UML Diagram Types**: Complete coverage from OMG UML 2.5.1 specification.
- **Progress Tracking**: Mark nodes as learning/done/skipped with persistent local storage.
- **Hands-On Practice**: Live Mermaid diagram editor with templates.
- **Dark/Light Mode**: Toggleable theme with system preference detection.
- **Multi-language**: Official support for **English**, **French**, and **Arabic** (with RTL support).
- **PDF Reference**: Integrated PDF text extraction for project source materials.

## Tech Stack

- React 18 with Vite
- React Flow for interactive diagrams
- i18next for localization
- Zustand for state management
- Tailwind CSS for styling
- Mermaid for diagram rendering
- PDF.js for document reference
- Framer Motion for animations
- Vitest for unit testing

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## Project Structure

```
src/
├── components/   # Reusable UI components
├── i18n/        # Translation files and config
├── data/         # UML data JSON
├── hooks/        # Custom React hooks
├── pages/        # Page components
├── store/        # Zustand store
├── utils/        # Utility functions (PDF parser, etc)
└── test/         # Test setup and mocks
```

## Localization (i18n)

Translations are managed in `src/i18n/locales/`. 
- `en.json`: English
- `fr.json`: Français
- `ar.json`: العربية (supports RTL)

## Testing

The project uses **Vitest** for unit testing.
```bash
npm test
```
Tests cover state management, utility functions, and component logic.

## Deployment

The project is optimized for deployment on Vercel or Netlify. A CI workflow is available in `.github/workflows/ci.yml`.

## Credits

- [OMG UML 2.5 Specification](https://www.omg.org/spec/UML/2.5/)
- [Mermaid.js](https://mermaid.js.org/)
- [react-i18next](https://react.i18next.com/)

## License

MIT# UMLRoadmap

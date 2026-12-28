// i18n must be initialised before any module that calls `t()` at load time
// (sidebar data, zod schemas, option lists), so the app itself is imported
// dynamically once it is ready.
import './lib/i18n'
// Styles
import './styles/index.css'

void import('./app').then(({ renderApp }) => renderApp())

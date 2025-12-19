// Main SurfaceAI component
export { SurfaceAI, type SurfaceAIProps } from './SurfaceAI';

// Component catalog
export {
  componentCatalog,
  getComponent,
  hasComponent,
  type CatalogComponentProps,
  type ComponentCatalog,
} from './components/catalog';

// Core utilities (for advanced use)
export {
  createAIUIStore,
  resolveBoundValue,
  type AIUIStore,
  type AIUIState,
  type AIUIActions,
  type CreateStoreOptions,
} from './core';

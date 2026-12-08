// Registry for Quick Preview renderers — maps entity types to preview components.
// Each renderer receives { record } and returns JSX to render inside the preview drawer.

const registry = new Map();

export function registerPreview(entityType, renderer) {
  registry.set(entityType, renderer);
}

export function getPreviewRenderer(entityType) {
  return registry.get(entityType);
}

export function getRegisteredPreviewTypes() {
  return Array.from(registry.keys());
}
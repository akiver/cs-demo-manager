import { DemoSource } from 'csdm/common/types/counter-strike';

export function isSourcesFilterActive(selectedSources: DemoSource[], availableSources: DemoSource[] = []) {
  if (selectedSources.length === 0) {
    return false;
  }

  const sources = availableSources.length > 0 ? availableSources : Object.values(DemoSource);

  return sources.some((source) => !selectedSources.includes(source));
}

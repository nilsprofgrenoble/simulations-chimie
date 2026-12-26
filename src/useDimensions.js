import { useCallback, useState } from 'react';

// Dimensions (viewBox) du schéma affiché dans le bloc qui porte la référence
export function useDimensions() {
  const [dim, setDim] = useState(null);
  const ref = useCallback(n => {
    const v = n?.querySelector('[data-figure-direct] svg')?.getAttribute('viewBox')?.split(' ').map(Number);
    if (v?.length === 4) setDim([v[2], v[3]]);
  }, []);
  return [dim, ref];
}

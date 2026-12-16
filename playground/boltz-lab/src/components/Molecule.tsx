import { useEffect, useRef } from 'react';
import SmilesDrawer from 'smiles-drawer';

const baseOptions = {
  padding: 6,
  bondThickness: 1.25,
  bondLength: 19,
  atomVisualization: 'default',
  fontSizeLarge: 5,
  fontSizeSmall: 4,
  terminalCarbons: false,
  explicitHydrogens: false,
  themes: {
    light: {
      C: '#1f2937',
      O: '#dc2626',
      N: '#2563eb',
      F: '#059669',
      CL: '#059669',
      BR: '#b45309',
      S: '#ca8a04',
      P: '#ea580c',
      BACKGROUND: '#ffffff',
    },
  },
};

const drawers = new Map<string, { draw: (tree: unknown, target: SVGElement | string, theme: string) => void }>();
const cache = new Map<string, string>();

function drawerFor(width: number, height: number) {
  const key = `${width}x${height}`;
  let drawer = drawers.get(key);
  if (!drawer) {
    drawer = new SmilesDrawer.SvgDrawer({ ...baseOptions, width, height });
    drawers.set(key, drawer);
  }
  return drawer;
}

/** Draws a molecule from its SMILES string. Cached, because tables redraw a lot. */
export function Molecule({
  smiles,
  width = 150,
  height = 76,
  title,
}: {
  smiles: string;
  width?: number;
  height?: number;
  title?: string;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const key = `${smiles}|${width}x${height}`;
    const cached = cache.get(key);
    if (cached) {
      node.innerHTML = cached;
      return;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    node.replaceChildren(svg);
    try {
      SmilesDrawer.parse(smiles, (tree: unknown) => {
        drawerFor(width, height).draw(tree, svg, 'light');
        cache.set(key, node.innerHTML);
      });
    } catch {
      node.textContent = smiles;
    }
  }, [smiles, width, height]);

  return <div className="molecule" style={{ width, height }} ref={host} title={title ?? smiles} />;
}

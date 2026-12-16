declare module 'smiles-drawer' {
  const SmilesDrawer: {
    SvgDrawer: new (options: Record<string, unknown>) => { draw: (tree: unknown, target: SVGElement | string, theme: string) => void };
    Parser: { parse: (smiles: string) => unknown };
    parse: (smiles: string, success: (tree: unknown) => void, error?: (err: unknown) => void) => void;
  };
  export default SmilesDrawer;
}

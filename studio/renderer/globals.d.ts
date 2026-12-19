export {};

declare global {
  interface Window {
    __oeApplyReadableType?: () => void;
    __oe03EntryTimer?: number;
    __oeOpenProductDetail?: (product: Record<string, unknown>) => void;
    __oeRouter?: unknown;
    __oeCatalogueReplay?: () => void;
    __oeSel?: Range;
  }
}

declare module '/studio/templates/registry.js' {
  export const DEFAULT_TEMPLATE_ID: string;
}

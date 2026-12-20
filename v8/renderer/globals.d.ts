export {};

declare global {
  interface Window {
    __oeRouter?: unknown;
    __oeCatalogueReplay?: () => void;
    __oeSel?: Range;
    __oeApplyReadableType?: () => void;
    __oe03EntryTimer?: number;
    __oeOpenProductDetail?: (product: {
      image?: string; name?: string; boothNo?: string; boothName?: string;
      price?: string; tag?: string; note?: string;
    }) => void;
  }
}

declare module '/v8/templates/registry.js' {
  export const DEFAULT_TEMPLATE_ID: string;
}

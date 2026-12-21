export {};

declare global {
  interface Document {
    __oeBookOpen?: (event: MouseEvent) => void;
  }
  interface Window {
    __oeStreetBound?: string;
    __oeApplyReadableType?: () => void;
    __oe03EntryTimer?: number;
    __oeOpenProductDetail?: (product: Record<string, unknown>) => void;
    __oeRouter?: {showPage:(page:string)=>void};
    __oeCatalogueReplay?: () => void;
    __oeSel?: Range;
  }
}

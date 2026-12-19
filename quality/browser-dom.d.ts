// Admin code is plain JS checked with checkJs. Its selectors / template lookups
// return HTMLElements and <template> nodes; these DOM conveniences are safe for
// the admin DOM, where every selector targets an HTML element.
interface Element {
  dataset: DOMStringMap;
  hidden: boolean;
  disabled: boolean;
  checked: boolean;
  content: any;
}
interface EventTarget {
  closest?(selector: string): Element | null;
}

/* Reviewed importance budget. Each category may shrink, never grow without an explicit policy change. */
export const IMPORTANCE_POLICY = {
  responsive: {
    budget: 38,
    category: 'breakpoint-layout',
    reason: 'Mobile breakpoints override desktop layout rules that share selectors.',
  },
  fixMobile: {
    budget: 6,
    category: 'device-fix',
    reason: 'Mobile chrome and safe-area corrections must beat template rules.',
  },
  hClip: {
    budget: 1,
    category: 'platform-fix',
    reason: 'Horizontal overflow guard for fixed-width template art.',
  },
  scrollbars: {
    budget: 5,
    category: 'platform-fix',
    reason: 'Scrollbar hiding is intentionally stronger than component styles.',
  },
  hidden: {
    budget: 1,
    category: 'utility',
    reason: '[hidden] must win over component display rules.',
  },
  social: {
    budget: 19,
    category: 'third-party-embed',
    reason: 'Social embeds and share controls need to override injected styles.',
  },
};

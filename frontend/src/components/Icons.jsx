// Small line icons (24px grid, stroke follows the text colour).
const I = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const IconHome = (p) => <I {...p}><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /></I>;
export const IconData = (p) => <I {...p}><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" /><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" /></I>;
export const IconModels = (p) => <I {...p}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></I>;
export const IconStatus = (p) => <I {...p}><path d="M3 12h4l3-8 4 16 3-8h4" /></I>;
export const IconLab = (p) => <I {...p}><path d="M9 3h6" /><path d="M10 3v6L4.5 19a1.5 1.5 0 001.3 2h12.4a1.5 1.5 0 001.3-2L14 9V3" /><path d="M7.5 15h9" /></I>;
export const IconIntel = (p) => <I {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12L18 6" /></I>;
export const IconArrow = (p) => <I {...p}><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></I>;
export const IconShieldAlert = (p) => <I size={44} {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" /><path d="M12 8v5" /><path d="M12 16.5v.01" /></I>;
export const IconShieldOk = (p) => <I size={44} {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></I>;

// Brand mark: a tiny radar.
export const Mark = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <circle cx="16" cy="16" r="14" stroke="#b78ac6" strokeWidth="1.5" />
    <circle cx="16" cy="16" r="8" stroke="#b78ac6" strokeWidth="1" opacity=".6" />
    <path d="M16 16L26 8" stroke="#5fd4b4" strokeWidth="2" strokeLinecap="round" />
    <circle cx="22" cy="21" r="2.4" fill="#ff4a5c" />
  </svg>
);

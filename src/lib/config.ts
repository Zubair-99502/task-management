// ============================================================
// HelpDesk Pro - Configuration
// ============================================================
// Toggle between 'demo' and 'live' mode:
//   - 'demo': Uses mock data, no backend required
//   - 'live': Connects to the Express.js backend API
//
// You can also set this via the VITE_API_MODE environment
// variable in a .env file at the project root:
//   VITE_API_MODE=live
//   VITE_API_BASE_URL=http://localhost:5000/api
// ============================================================

export const APP_CONFIG = {
  /** 'demo' = mock data only, 'live' = real backend API */
  API_MODE: (import.meta.env.VITE_API_MODE as string) || 'demo',

  /** Base URL for the Express backend */
  API_BASE_URL: (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:5000/api',

  /** How often to poll for ticket updates in live mode (ms) */
  POLL_INTERVAL: 30000,

  /** Maximum retry attempts for failed API calls */
  MAX_RETRIES: 2,

  /** Timeout for API requests (ms) */
  REQUEST_TIMEOUT: 15000,

  /** Token key in localStorage */
  TOKEN_KEY: 'helpdesk_token',

  /** User key in localStorage */
  USER_KEY: 'helpdesk_user',

  /** API mode key in localStorage (allows runtime toggle) */
  MODE_KEY: 'helpdesk_api_mode',
};

/**
 * Returns the current API mode, checking localStorage override first,
 * then falling back to the env / default config value.
 */
export const getApiMode = (): 'demo' | 'live' => {
  const stored = localStorage.getItem(APP_CONFIG.MODE_KEY);
  if (stored === 'live' || stored === 'demo') return stored;
  return APP_CONFIG.API_MODE === 'live' ? 'live' : 'demo';
};

export const setApiMode = (mode: 'demo' | 'live') => {
  localStorage.setItem(APP_CONFIG.MODE_KEY, mode);
};

export const isLiveMode = () => getApiMode() === 'live';

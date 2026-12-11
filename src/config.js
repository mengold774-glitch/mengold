// Public Google Web OAuth client ID, not a secret. Both origins must be
// authorized in Google Cloud. Empty VITE_GOOGLE_CLIENT_ID explicitly disables
// Google for offline/fallback testing; a build variable can override this value.
export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  ?? '631466892302-9f0aqv3q42ec0sb4k31mk081o87aupbb.apps.googleusercontent.com';

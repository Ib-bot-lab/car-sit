import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const LOCAL_KEY = 'nova.firebaseConfig';

const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

function readLocalConfig() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const isValid = (c) => !!(c && c.apiKey && c.projectId && c.appId);

// Priority: .env config (what real visitors get) → config pasted in the admin panel (this browser only).
const envValid = isValid(envConfig);
const localConfig = envValid ? null : readLocalConfig();
const config = envValid ? envConfig : isValid(localConfig) ? localConfig : null;

const hasBucket = !!(config && config.storageBucket);

let app = null;
let db = null;
let auth = null;
let storage = null;

if (config) {
  try {
    app = initializeApp(config);
    db = getFirestore(app);
    auth = getAuth(app);
    storage = hasBucket ? getStorage(app) : null;
  } catch (err) {
    console.error('[firebase] init failed, falling back to demo mode', err);
    app = db = auth = storage = null;
  }
}

export const isLive = !!db;
export const hasStorage = !!storage;
export const configSource = !isLive ? 'none' : envValid ? 'env' : 'browser';

export { app, db, auth, storage };
export const projectId = config?.projectId || null;

/** Save a Firebase web config in this browser (used from the admin Settings page). */
export function saveBrowserConfig(cfg) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(cfg));
}
export function clearBrowserConfig() {
  localStorage.removeItem(LOCAL_KEY);
}

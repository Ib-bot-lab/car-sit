// One API for the whole app. LIVE mode → Firebase (Firestore/Auth/Storage).
// DEMO mode → the same functions backed by localStorage, seeded with sample data.
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, orderBy, writeBatch,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail,
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage, isLive, hasStorage } from './firebase';
import { DEMO_CARS, DEMO_LEADS, DEFAULT_SETTINGS, DEMO_VERSION } from '../data/demo';

export const mode = isLive ? 'live' : 'demo';

/* ───────────────────────── demo storage helpers ───────────────────────── */
const K = {
  cars: 'nova.demo.cars',
  leads: 'nova.demo.leads',
  settings: 'nova.demo.settings',
  admin: 'nova.demo.admin',
  session: 'nova.demo.session',
};
const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    throw new Error('Browser storage is full. Use image URLs or smaller photos in demo mode.');
  }
};
// When the sample inventory changes, drop the copy an older version cached in this browser.
if (!isLive) {
  try {
    if (localStorage.getItem('nova.demo.version') !== String(DEMO_VERSION)) {
      [K.cars, K.leads, K.settings].forEach((k) => localStorage.removeItem(k));
      localStorage.setItem('nova.demo.version', String(DEMO_VERSION));
    }
  } catch {
    /* storage unavailable: fall back to in-memory defaults */
  }
}

const demoCars = () => read(K.cars, null) ?? (write(K.cars, DEMO_CARS), DEMO_CARS);
const demoLeads = () => read(K.leads, null) ?? (write(K.leads, DEMO_LEADS), DEMO_LEADS);
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export function slugify(car) {
  const base = `${car.make}-${car.model}-${car.year}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

const byNewest = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);

/* ─────────────────────────────── cars ─────────────────────────────── */
export async function listCars() {
  if (!isLive) {
    await wait(150);
    return [...demoCars()].sort(byNewest);
  }
  const snap = await getDocs(query(collection(db, 'cars'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getCar(id) {
  if (!isLive) return demoCars().find((c) => c.id === id) || null;
  const d = await getDoc(doc(db, 'cars', id));
  return d.exists() ? { id: d.id, ...d.data() } : null;
}

export async function saveCar(car) {
  const data = { ...car, updatedAt: Date.now() };
  if (!data.createdAt) data.createdAt = Date.now();
  const id = data.id || slugify(data);
  delete data.id;
  if (!isLive) {
    const cars = demoCars().filter((c) => c.id !== id);
    write(K.cars, [{ id, ...data }, ...cars]);
    return id;
  }
  await setDoc(doc(db, 'cars', id), data);
  return id;
}

export async function updateCar(id, patch) {
  if (!isLive) {
    write(K.cars, demoCars().map((c) => (c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c)));
    return;
  }
  await updateDoc(doc(db, 'cars', id), { ...patch, updatedAt: Date.now() });
}

export async function deleteCar(id) {
  if (!isLive) {
    write(K.cars, demoCars().filter((c) => c.id !== id));
    return;
  }
  await deleteDoc(doc(db, 'cars', id));
}

/** Copy the sample inventory into a live, empty Firestore. */
export async function seedDemoCars() {
  if (!isLive) return;
  const batch = writeBatch(db);
  DEMO_CARS.forEach(({ id, ...data }) => batch.set(doc(db, 'cars', id), { ...data, createdAt: Date.now() - Math.random() * 1e9 }));
  await batch.commit();
}

/* ─────────────────────────────── leads ─────────────────────────────── */
export async function createLead(lead) {
  const data = { ...lead, status: 'new', createdAt: Date.now() };
  if (!isLive) {
    await wait(500);
    write(K.leads, [{ id: `lead-${Date.now()}`, ...data }, ...demoLeads()]);
    return;
  }
  await addDoc(collection(db, 'leads'), data);
}

export async function listLeads() {
  if (!isLive) return [...demoLeads()].sort(byNewest);
  const snap = await getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateLead(id, patch) {
  if (!isLive) {
    write(K.leads, demoLeads().map((l) => (l.id === id ? { ...l, ...patch } : l)));
    return;
  }
  await updateDoc(doc(db, 'leads', id), patch);
}

export async function deleteLead(id) {
  if (!isLive) {
    write(K.leads, demoLeads().filter((l) => l.id !== id));
    return;
  }
  await deleteDoc(doc(db, 'leads', id));
}

/* ─────────────────────────────── settings ─────────────────────────────── */
export async function getSettings() {
  if (!isLive) return { ...DEFAULT_SETTINGS, ...read(K.settings, {}) };
  const d = await getDoc(doc(db, 'settings', 'site'));
  return { ...DEFAULT_SETTINGS, ...(d.exists() ? d.data() : {}) };
}

export async function saveSettings(settings) {
  if (!isLive) {
    write(K.settings, settings);
    return;
  }
  await setDoc(doc(db, 'settings', 'site'), settings, { merge: true });
}

/* ─────────────────────────────── images ─────────────────────────────── */
/** Resize an image file in the browser and return a JPEG Blob. */
export function compressImage(file, maxSize = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process image'))), 'image/jpeg', quality);
    };
    img.onerror = () => reject(new Error('Unsupported image file'));
    img.src = url;
  });
}

const blobToDataUrl = (blob) =>
  new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });

/**
 * Upload a photo and return its URL.
 * Live + Storage bucket → Firebase Storage. Otherwise → a small inline image (data URL).
 */
export async function uploadImage(file) {
  if (isLive && hasStorage) {
    const blob = await compressImage(file, 2000, 0.85);
    const r = ref(storage, `cars/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`);
    await uploadBytes(r, blob, { contentType: 'image/jpeg' });
    return getDownloadURL(r);
  }
  // Without Storage the photo is kept inline, so keep it small (Firestore docs max 1 MB).
  const blob = await compressImage(file, 1100, 0.7);
  return blobToDataUrl(blob);
}

/* ─────────────────────────────── admin auth ─────────────────────────────── */
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Has the first admin account been created yet? */
export async function adminExists() {
  if (!isLive) return !!read(K.admin, null);
  const d = await getDoc(doc(db, 'meta', 'admin'));
  return d.exists();
}

/** First-run setup: create the one admin account. */
export async function setupAdmin(email, password) {
  if (await adminExists()) throw new Error('An admin account already exists. Please sign in.');
  if (!isLive) {
    const salt = crypto.getRandomValues(new Uint32Array(2)).join('');
    write(K.admin, { email: email.toLowerCase(), salt, hash: await sha256(salt + password), createdAt: Date.now() });
    sessionStorage.setItem(K.session, email.toLowerCase());
    notifyDemoAuth();
    return;
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, 'meta', 'admin'), { uid: cred.user.uid, createdAt: Date.now() });
}

export async function login(email, password) {
  if (!isLive) {
    await wait(400);
    const admin = read(K.admin, null);
    if (!admin || admin.email !== email.toLowerCase() || admin.hash !== (await sha256(admin.salt + password))) {
      throw new Error('Wrong email or password.');
    }
    sessionStorage.setItem(K.session, admin.email);
    notifyDemoAuth();
    return;
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const meta = await getDoc(doc(db, 'meta', 'admin'));
  if (!meta.exists() || meta.data().uid !== cred.user.uid) {
    await signOut(auth);
    throw new Error('This account is not the site admin.');
  }
}

/** Live: email a reset link. Demo: not available (use "Reset demo" instead). */
export async function resetPassword(email) {
  if (!isLive) throw new Error('In demo mode, use “Reset demo data” below to start over.');
  await sendPasswordResetEmail(auth, email);
}

export async function logout() {
  if (!isLive) {
    sessionStorage.removeItem(K.session);
    notifyDemoAuth();
    return;
  }
  await signOut(auth);
}

const demoAuthListeners = new Set();
function notifyDemoAuth() {
  const email = sessionStorage.getItem(K.session);
  demoAuthListeners.forEach((cb) => cb(email ? { email } : null));
}

/** Subscribe to the signed-in admin (null when signed out). Returns an unsubscribe fn. */
export function onAdminChange(cb) {
  if (!isLive) {
    demoAuthListeners.add(cb);
    notifyDemoAuth();
    return () => demoAuthListeners.delete(cb);
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return cb(null);
    try {
      const meta = await getDoc(doc(db, 'meta', 'admin'));
      cb(meta.exists() && meta.data().uid === user.uid ? { email: user.email } : null);
    } catch {
      cb(null);
    }
  });
}

/** Wipe all demo data in this browser (admin, cars, leads, settings). */
export function resetDemo() {
  Object.values(K).forEach((k) => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
}

export function friendlyError(err) {
  const code = err?.code || '';
  const map = {
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'Wrong email or password.',
    'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'That email address is not valid.',
    'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.',
    'auth/operation-not-allowed': 'Enable Email/Password sign-in in Firebase → Authentication.',
    'permission-denied': 'Permission denied. Did you deploy firestore.rules?',
  };
  return map[code] || err?.message || 'Something went wrong.';
}

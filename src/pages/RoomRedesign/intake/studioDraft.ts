import type { IntakeImage } from './intakeTypes';

type DraftFields = { step: 1 | 2 | 3; note: string; preserved: string; budget: string; intent?: number };
export type StudioDraft = DraftFields & { photo: IntakeImage };
type StoredPhoto = { photo: IntakeImage; expiresAt: number };

const tabKey = 'homa.studio.draft.tab';
const fieldsKey = 'homa.studio.draft.fields';
const draftLifetime = 24 * 60 * 60 * 1000;
const scopedKey = (key: string, scope?: string) => scope ? key + ':' + scope : key;

function openDraftDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('homa-studio-drafts', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('photos').createIndex('expiresAt', 'expiresAt');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function updatePhotos(update: (store: IDBObjectStore) => void) {
  const db = await openDraftDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('photos', 'readwrite');
      update(tx.objectStore('photos'));
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      tx.onerror = () => reject(tx.error);
    });
  } finally { db.close(); }
}

let pendingPhotoWrite = Promise.resolve();
function queuePhotoUpdate(update: (store: IDBObjectStore) => void) {
  const next = pendingPhotoWrite.catch(() => {}).then(() => updatePhotos(update));
  pendingPhotoWrite = next;
  return next;
}

export async function restoreStudioDraft(scope?: string): Promise<StudioDraft | null> {
  try {
    const tab = sessionStorage.getItem(scopedKey(tabKey, scope));
    if (typeof indexedDB === 'undefined') return null;
    await pendingPhotoWrite.catch(() => {});
    await queuePhotoUpdate(store => {
      const expired = store.index('expiresAt').openCursor(IDBKeyRange.upperBound(Date.now()));
      expired.onsuccess = () => {
        const cursor = expired.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };
    });
    if (!tab) return null;
    const db = await openDraftDatabase();
    try {
      const stored = await new Promise<StoredPhoto | undefined>((resolve, reject) => {
        const request = db.transaction('photos').objectStore('photos').get(tab);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      if (!stored?.photo || stored.expiresAt <= Date.now()) return null;
      const fields: Partial<DraftFields> = JSON.parse(sessionStorage.getItem(scopedKey(fieldsKey, scope)) || '{}');
      return {
        photo: stored.photo,
        step: fields.step === 1 || fields.step === 3 ? fields.step : 2,
        note: typeof fields.note === 'string' ? fields.note : '',
        preserved: typeof fields.preserved === 'string' ? fields.preserved : '',
        budget: typeof fields.budget === 'string' ? fields.budget : '',
        ...(typeof fields.intent === 'number' && [0, 1, 2, 3].includes(fields.intent) ? { intent: fields.intent } : {}),
      };
    } finally { db.close(); }
  } catch { return null; }
}

export function saveStudioDraftFields(fields: DraftFields, scope?: string) {
  try { sessionStorage.setItem(scopedKey(fieldsKey, scope), JSON.stringify(fields)); return true; }
  catch { return false; }
}

export async function saveStudioDraftPhoto(photo: IntakeImage, scope?: string) {
  const key = scopedKey(tabKey, scope);
  const tab = sessionStorage.getItem(key) || crypto.randomUUID();
  sessionStorage.setItem(key, tab);
  await queuePhotoUpdate(store => store.put({ photo, expiresAt: Date.now() + draftLifetime }, tab));
}

export async function clearStudioDraft(scope?: string) {
  try {
    const key = scopedKey(tabKey, scope);
    const tab = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(scopedKey(fieldsKey, scope));
    if (tab) await queuePhotoUpdate(store => store.delete(tab));
  } catch { /* The draft is already inaccessible if its tab key was removed. */ }
}

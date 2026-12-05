import { vi } from 'vitest';

// Model the exclusive IndexedDB transaction scheduler, not a localStorage lock.
export function mockExclusiveTransactions() {
  const queue: (() => void)[] = [];
  let busy = false;
  const startNext = () => {
    if (busy || queue.length === 0) return;
    busy = true;
    queue.shift()!();
  };
  vi.stubGlobal('indexedDB', { open: () => {
    const open = { onsuccess: () => {}, result: {
      close() {}, transaction: () => {
        let requested = false;
        let schedule = () => {};
        const tx = { oncomplete: () => {}, objectStore: () => ({ get: () => {
          const request = { onsuccess: () => {} };
          requested = true;
          schedule = () => setTimeout(() => {
            requested = false;
            request.onsuccess();
            if (requested) schedule();
            else { tx.oncomplete(); busy = false; startNext(); }
          }, 0);
          return request;
        } }) };
        queue.push(() => schedule());
        queueMicrotask(startNext);
        return tx;
      },
    } };
    queueMicrotask(() => open.onsuccess());
    return open;
  } });
}

import { getMaxConcurrentVideoSlots } from './videoAdaptive';

const held = new Set<string>();
const queue: Array<{ id: string; resolve: () => void; reject: (err: Error) => void }> = [];

function pumpQueue() {
  const limit = getMaxConcurrentVideoSlots();
  while (queue.length > 0 && held.size < limit) {
    const next = queue.shift()!;
    held.add(next.id);
    next.resolve();
  }
}

export function acquireVideoSlot(id: string, priority: boolean): Promise<void> {
  if (priority) return Promise.resolve();
  if (held.has(id)) return Promise.resolve();

  const limit = getMaxConcurrentVideoSlots();
  if (held.size < limit) {
    held.add(id);
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    queue.push({ id, resolve, reject });
  });
}

export function releaseVideoSlot(id: string, priority: boolean) {
  if (priority) return;

  const wasHeld = held.delete(id);
  if (!wasHeld) {
    const i = queue.findIndex((w) => w.id === id);
    if (i >= 0) queue.splice(i, 1);
    return;
  }
  pumpQueue();
}

/** Re-evaluate waiters when viewport crosses mobile/desktop decode budget. */
if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
  const onProfileChange = () => pumpQueue();
  mq.addEventListener('change', onProfileChange);
}
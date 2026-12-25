export type BookIntent = {
  slug: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
};

const KEY = 'mashpi_book_intent';

export function saveBookIntent(intent: BookIntent) {
  sessionStorage.setItem(KEY, JSON.stringify(intent));
}

export function peekBookIntent(): BookIntent | null {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as BookIntent;
  } catch {
    return null;
  }
}

export function clearBookIntent() {
  sessionStorage.removeItem(KEY);
}

export function consumeBookIntent(): BookIntent | null {
  const intent = peekBookIntent();
  if (intent) clearBookIntent();
  return intent;
}
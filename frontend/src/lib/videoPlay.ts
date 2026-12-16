export function primeVideoForAutoplay(el: HTMLVideoElement) {
  el.muted = true;
  el.defaultMuted = true;
  el.setAttribute('muted', '');
  el.playsInline = true;
  el.setAttribute('playsinline', '');
}

export async function safeVideoPlay(el: HTMLVideoElement): Promise<boolean> {
  primeVideoForAutoplay(el);
  try {
    await el.play();
    return true;
  } catch {
    return false;
  }
}
/** Event of Chromium browsers that allows to offer the installation. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

let promptEvent: InstallPromptEvent | undefined;

const isStandalone = (): boolean =>
  matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isAppleTouch = (): boolean =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

/** Starts to watch for the browser's offer. Must run early, the event comes only once. */
export function watchInstall(onChange: () => void): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    onChange();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = undefined;
    onChange();
  });
}

/** How the trainer can be installed here: by button, by hand (iPhone, iPad) or not at all. */
export function installWay(): 'button' | 'by-hand' | 'none' {
  if (isStandalone()) return 'none';
  if (promptEvent) return 'button';
  return isAppleTouch() ? 'by-hand' : 'none';
}

/** Opens the browser's dialog. */
export async function install(): Promise<void> {
  const event = promptEvent;
  promptEvent = undefined;
  await event?.prompt();
}

/**
 * In-memory only. A cold start plays the intro once, then the existing route
 * (onboarding, preferences, or home) continues. Reloading the app plays it again.
 */
let played = false;

export function hasPlayedLaunch(): boolean {
  return played;
}

export function markLaunchPlayed(): void {
  played = true;
}

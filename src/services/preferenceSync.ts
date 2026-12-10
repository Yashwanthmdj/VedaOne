let enabled = false;

export function setAccountPreferenceSync(value: boolean): void {
  enabled = value;
}

export function accountPreferenceSyncEnabled(): boolean {
  return enabled;
}

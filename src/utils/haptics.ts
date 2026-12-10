import * as Haptics from 'expo-haptics';

export async function selectionHaptic(): Promise<void> {
  try {
    await Haptics.selectionAsync();
  } catch {
    // Haptics are unavailable on some simulators, browsers, and devices.
  }
}

export async function lightImpact(): Promise<void> {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics are unavailable on some simulators, browsers, and devices.
  }
}

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

type MotionPreference = {
  ready: boolean;
  enabled: boolean;
};

/**
 * `enabled` stays false until the platform reports that motion is allowed.
 * Decorative animation stays off for reduced-motion users and during the
 * brief moment before the preference is known.
 * `ready` becomes true once that preference is known, so the launch intro
 * can play or skip instead of waiting forever.
 */
export function useMotionPreference(): MotionPreference {
  const [preference, setPreference] = useState<MotionPreference>({ ready: false, enabled: false });

  useEffect(() => {
    let mounted = true;
    let fallback: ReturnType<typeof setTimeout> | undefined;

    const apply = (reduced: boolean) => {
      if (mounted) {
        setPreference({ ready: true, enabled: !reduced });
      }
    };

    if (typeof AccessibilityInfo.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled().then(apply).catch(() => apply(false));
    } else {
      fallback = setTimeout(() => apply(true), 0);
    }

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', apply);

    return () => {
      mounted = false;
      if (fallback) {
        clearTimeout(fallback);
      }
      subscription.remove();
    };
  }, []);

  return preference;
}

export function useMotionEnabled(): boolean {
  return useMotionPreference().enabled;
}

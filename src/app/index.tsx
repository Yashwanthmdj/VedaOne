import { Redirect } from 'expo-router';

import { hasPlayedLaunch } from '@/state/launchSession';
import { useGuestStore } from '@/state/guestStore';
import { nextRoute } from '@/validation/guest';

export default function Gate() {
  const hydrated = useGuestStore((state) => state.hydrated);
  const welcomeSeen = useGuestStore((state) => state.welcomeSeen);
  const onboardingComplete = useGuestStore((state) => state.onboardingComplete);
  const cityId = useGuestStore((state) => state.cityId);

  if (!hydrated) {
    return null;
  }

  if (!hasPlayedLaunch()) {
    return <Redirect href="/welcome" />;
  }

  return <Redirect href={nextRoute({ welcomeSeen, onboardingComplete, cityId })} />;
}

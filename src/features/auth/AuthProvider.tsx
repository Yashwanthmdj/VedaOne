import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import type { Session } from '@supabase/supabase-js';

import { readPublicEnv, type PublicEnv } from '@/config/env';
import { hydrateAccountPreferences, saveAccountPreferences } from '@/services/accountApi';
import { queryClient } from '@/services/queryClient';
import { accountPreferenceSyncEnabled, setAccountPreferenceSync } from '@/services/preferenceSync';
import { getSupabase } from '@/services/supabase';
import { useGuestStore } from '@/state/guestStore';

type AuthContextValue = {
  ready: boolean;
  env: PublicEnv;
  session: Session | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const env = useMemo(() => readPublicEnv(), []);
  const [ready, setReady] = useState(!env.supabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      return;
    }

    let mounted = true;
    let previousUserId: string | null = null;

    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) {
          return;
        }
        previousUserId = data.session?.user.id ?? null;
        setSession(data.session);
        setReady(true);
      })
      .catch(() => {
        if (mounted) {
          setReady(true);
        }
      });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      const nextUserId = next?.user.id ?? null;
      if (previousUserId && previousUserId !== nextUserId) {
        setAccountPreferenceSync(false);
        queryClient.clear();
        useGuestStore.getState().clearPrivateGuestData();
      }
      previousUserId = nextUserId;
      setSession(next);
    });

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void supabase.auth.startAutoRefresh();
      } else {
        void supabase.auth.stopAutoRefresh();
      }
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
      subscription.remove();
    };
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) {
      return;
    }
    let mounted = true;
    void hydrateAccountPreferences()
      .catch(() => undefined)
      .finally(() => {
        if (mounted) {
          setAccountPreferenceSync(true);
        }
      });
    return () => {
      mounted = false;
      setAccountPreferenceSync(false);
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      return;
    }
    return useGuestStore.subscribe((state, previous) => {
      if (!accountPreferenceSyncEnabled()) {
        return;
      }
      if (
        state.cityId === previous.cityId &&
        state.countryCode === previous.countryCode &&
        state.language === previous.language &&
        state.traditionIds.join('|') === previous.traditionIds.join('|')
      ) {
        return;
      }
      void saveAccountPreferences({
        countryCode: state.countryCode,
        cityId: state.cityId,
        languageCode: state.language,
        traditionSlugs: state.traditionIds,
      }).catch(() => undefined);
    });
  }, [userId]);

  const value = useMemo(() => ({ ready, env, session }), [env, ready, session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('AuthProvider is missing.');
  }
  return value;
}

import { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAuth } from '@/features/auth/AuthProvider';
import { authMessageKey } from '@/features/auth/SignInScreen';
import type { TranslationKey } from '@/i18n';
import { useCopy } from '@/hooks/useCopy';
import { AccountError, loadNotificationPreferences, saveNotificationPreferences } from '@/services/accountApi';
import { useGuestStore } from '@/state/guestStore';
import { colors, spacing } from '@/theme';
import { selectionHaptic } from '@/utils/haptics';
import type { NotificationPreferenceInput } from '@/validation/auth';
import type { NotificationPrefKey } from '@/validation/guest';

const ROWS: { key: NotificationPrefKey; label: TranslationKey; hint: TranslationKey }[] = [
  { key: 'festivals', label: 'notifications.festivals', hint: 'notifications.festivalsHint' },
  { key: 'bookings', label: 'notifications.bookings', hint: 'notifications.bookingsHint' },
  { key: 'reminders', label: 'notifications.reminders', hint: 'notifications.remindersHint' },
];

const EMPTY_SERVER: NotificationPreferenceInput = {
  panchang: false,
  festivals: false,
  appointments: false,
  promotional: false,
  reminderLocalTime: null,
  quietStart: null,
  quietEnd: null,
  languageCode: 'en',
};

export function NotificationsScreen() {
  const t = useCopy();
  const { session } = useAuth();
  const prefs = useGuestStore((state) => state.notificationPrefs);
  const language = useGuestStore((state) => state.language);
  const setNotificationPref = useGuestStore((state) => state.setNotificationPref);
  const [serverPrefs, setServerPrefs] = useState<NotificationPreferenceInput>(EMPTY_SERVER);
  const [status, setStatus] = useState<string | undefined>();

  useEffect(() => {
    if (!session) {
      return;
    }
    let mounted = true;
    void loadNotificationPreferences()
      .then((loaded) => {
        if (!mounted) {
          return;
        }
        setServerPrefs(loaded);
        setNotificationPref('festivals', loaded.festivals);
        setNotificationPref('bookings', loaded.appointments);
      })
      .catch((caught) => {
        if (mounted) {
          setStatus(t(authMessageKey(caught instanceof AccountError ? caught.code : 'generic')));
        }
      });
    return () => {
      mounted = false;
    };
  }, [session, setNotificationPref, t]);

  async function save(next: NotificationPreferenceInput) {
    setServerPrefs(next);
    try {
      await saveNotificationPreferences({ ...next, languageCode: language });
      setStatus(t('notifications.accountSaved'));
    } catch {
      setStatus(t('notifications.syncFailed'));
    }
  }

  return (
    <ScreenContainer decoration="quiet" keyboardAvoiding>
      <AppHeader title={t('notifications.title')} />
      <AppText variant="body" tone="secondary">
        {t('notifications.disclaimer')}
      </AppText>
      <AppText variant="caption" tone="muted">
        {t('notifications.notPush')}
      </AppText>
      {status ? <AppText variant="caption">{status}</AppText> : null}
      <View style={styles.list}>
        {ROWS.map((row) => (
          <View key={row.key} style={styles.row}>
            <View style={styles.copy}>
              <AppText variant="label">{t(row.label)}</AppText>
              <AppText variant="caption" tone="secondary">
                {t(row.hint)}
              </AppText>
            </View>
            <Switch
              accessibilityLabel={t(row.label)}
              accessibilityHint={t(row.hint)}
              value={session ? (row.key === 'festivals' ? serverPrefs.festivals : row.key === 'bookings' ? serverPrefs.appointments : prefs.reminders) : prefs[row.key]}
              onValueChange={(value) => {
                void selectionHaptic();
                setNotificationPref(row.key, value);
                if (!session || row.key === 'reminders') {
                  return;
                }
                void save({
                  ...serverPrefs,
                  festivals: row.key === 'festivals' ? value : serverPrefs.festivals,
                  appointments: row.key === 'bookings' ? value : serverPrefs.appointments,
                  languageCode: language,
                });
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
            />
          </View>
        ))}
        {session ? (
          <>
            <AccountSwitch
              label={t('notifications.panchang')}
              hint={t('notifications.panchangHint')}
              value={serverPrefs.panchang}
              onChange={(value) => void save({ ...serverPrefs, panchang: value, languageCode: language })}
            />
            <AccountSwitch
              label={t('notifications.promotional')}
              hint={t('notifications.promotionalHint')}
              value={serverPrefs.promotional}
              onChange={(value) => void save({ ...serverPrefs, promotional: value, languageCode: language })}
            />
            <AppInput
              label={t('notifications.reminderTime')}
              value={serverPrefs.reminderLocalTime ?? ''}
              onChangeText={(value) => setServerPrefs((current) => ({ ...current, reminderLocalTime: value || null }))}
              onEndEditing={() => void save({ ...serverPrefs, languageCode: language })}
              placeholder="07:30"
              autoCapitalize="none"
            />
          </>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

function AccountSwitch({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <AppText variant="label">{label}</AppText>
        <AppText variant="caption" tone="secondary">
          {hint}
        </AppText>
      </View>
      <Switch
        accessibilityLabel={label}
        accessibilityHint={hint}
        value={value}
        onValueChange={(next) => {
          void selectionHaptic();
          onChange(next);
        }}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});

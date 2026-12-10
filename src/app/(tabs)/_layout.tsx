import { NativeTabs } from 'expo-router/native-tabs';

import { useCopy } from '@/hooks/useCopy';
import { colors } from '@/theme';
import { selectionHaptic } from '@/utils/haptics';

const tabListeners = {
  tabPress: () => {
    void selectionHaptic();
  },
};

export default function TabsLayout() {
  const t = useCopy();

  return (
    <NativeTabs
      backgroundColor={colors.surface}
      indicatorColor={colors.accentGold}
      iconColor={{ default: colors.textSecondary, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.textSecondary, fontSize: 11 },
        selected: { color: colors.primary, fontSize: 11 },
      }}
      labelVisibilityMode="labeled">
      <NativeTabs.Trigger name="home" listeners={tabListeners}>
        <NativeTabs.Trigger.Label>{t('tabs.home')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendar" listeners={tabListeners}>
        <NativeTabs.Trigger.Label>{t('tabs.calendar')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="explore" listeners={tabListeners}>
        <NativeTabs.Trigger.Label>{t('tabs.explore')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="bookings" listeners={tabListeners}>
        <NativeTabs.Trigger.Label>{t('tabs.bookings')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile" listeners={tabListeners}>
        <NativeTabs.Trigger.Label>{t('tabs.profile')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

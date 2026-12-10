import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Motion';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { getCity, localizedName } from '@/data/locations';
import { listFestivals } from '@/data/religious';
import { useCopy } from '@/hooks/useCopy';
import { useGuestStore } from '@/state/guestStore';
import { colors, layout, radius, spacing } from '@/theme';
import { selectionHaptic } from '@/utils/haptics';
import {
  daysInMonth,
  formatCivilDate,
  formatMonthYear,
  shiftMonth,
  weekdayLabels,
  weekdayOfCivilDate,
  zonedYearMonth,
} from '@/utils/time';

export function CalendarScreen() {
  const t = useCopy();
  const language = useGuestStore((state) => state.language);
  const city = getCity(useGuestStore((state) => state.cityId));
  const locale = language === 'te' ? 'te-IN' : 'en-US';
  const initial = city ? zonedYearMonth(new Date(), city.timeZone) : zonedYearMonth(new Date(), 'UTC');
  const [cursor, setCursor] = useState(initial);
  const [selectedDay, setSelectedDay] = useState(1);
  const festivals = listFestivals();
  const timeZone = city?.timeZone ?? 'UTC';
  const leading = weekdayOfCivilDate(cursor.year, cursor.month, 1, timeZone);
  const count = daysInMonth(cursor.year, cursor.month);
  const labels = weekdayLabels(locale);
  const cells: (number | null)[] = [...Array.from({ length: leading }, () => null), ...Array.from({ length: count }, (_, index) => index + 1)];
  const safeDay = Math.min(selectedDay, count);
  const dayFestivals = festivals.filter(
    (festival) => festival.localDate === isoDate(cursor.year, cursor.month, safeDay),
  );
  const today = zonedYearMonth(new Date(), timeZone);
  const todayDay =
    today.year === cursor.year && today.month === cursor.month ? zonedDay(new Date(), timeZone) : null;

  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('calendar.title')} showBack={false} />
      <AppText variant="body" tone="secondary">
        {t('calendar.body')}
      </AppText>
      {city ? (
        <AppText variant="caption" tone="muted">
          {localizedName(city.name, language)} · {t('calendar.timezoneLabel')} {city.timeZone}
        </AppText>
      ) : null}
      <Reveal index={1}>
      <AppCard tone="elevated" style={styles.monthCard}>
      <View style={styles.monthRow}>
        <AppButton
          variant="ghost"
          hideLabel
          label={t('calendar.previousMonth')}
          onPress={() => setCursor((current) => shiftMonth(current.year, current.month, -1))}
          icon={<AppText tone="brand">‹</AppText>}
        />
        <AppText variant="heading">{formatMonthYear(cursor.year, cursor.month, locale)}</AppText>
        <AppButton
          variant="ghost"
          hideLabel
          label={t('calendar.nextMonth')}
          onPress={() => setCursor((current) => shiftMonth(current.year, current.month, 1))}
          icon={<AppText tone="brand">›</AppText>}
        />
      </View>
      <View style={styles.weekdays}>
        {labels.map((label, index) => (
          <AppText key={`${label}-${index}`} variant="caption" tone="secondary" center style={styles.cell}>
            {label}
          </AppText>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((day, index) =>
          day === null ? (
            <View key={`empty-${index}`} style={styles.cell} />
          ) : (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityState={{ selected: day === safeDay }}
              accessibilityLabel={t('calendar.selectDay', {
                date: formatCivilDate(cursor.year, cursor.month, day, locale),
              })}
              onPress={() => {
                void selectionHaptic();
                setSelectedDay(day);
              }}
              style={({ pressed }) => [
                styles.cell,
                styles.day,
                day === todayDay && styles.dayToday,
                day === safeDay && styles.daySelected,
                pressed && styles.dayPressed,
              ]}>
              <AppText variant="label" tone={day === safeDay ? 'inverse' : 'primary'}>
                {day}
              </AppText>
            </Pressable>
          ),
        )}
      </View>
      </AppCard>
      </Reveal>
      <AppCard tone="elevated">
        <AppText variant="label">{formatCivilDate(cursor.year, cursor.month, safeDay, locale)}</AppText>
        {dayFestivals.length === 0 ? (
          <AppText tone="secondary">{t('calendar.pending')}</AppText>
        ) : (
          dayFestivals.map((festival) => (
            <AppText key={festival.id}>
              {festival.name} · {festival.source}
            </AppText>
          ))
        )}
      </AppCard>
    </ScreenContainer>
  );
}

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function zonedDay(date: Date, timeZone: string): number {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone, day: 'numeric' }).format(date));
}

const styles = StyleSheet.create({
  monthCard: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekdays: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: layout.minTouch,
  },
  day: {
    borderRadius: radius.md,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.accentGold,
  },
  daySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayPressed: {
    opacity: 0.82,
  },
});

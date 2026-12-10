import { AppCard } from '@/components/ui/AppCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Motion';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { listBookings } from '@/data/religious';
import { useCopy } from '@/hooks/useCopy';

export function BookingsScreen() {
  const t = useCopy();
  const bookings = listBookings();

  return (
    <ScreenContainer decoration="quiet">
      <AppHeader title={t('bookings.title')} showBack={false} />
      {bookings.length === 0 ? (
        <Reveal index={1}>
          <EmptyState title={t('bookings.emptyTitle')} body={t('bookings.emptyBody')} />
        </Reveal>
      ) : (
        bookings.map((booking) => (
          <AppCard key={booking.id}>
            <AppText variant="label">{booking.service}</AppText>
            <AppText variant="caption" tone="secondary">
              {booking.startsAtUtc} · {booking.status}
            </AppText>
          </AppCard>
        ))
      )}
    </ScreenContainer>
  );
}

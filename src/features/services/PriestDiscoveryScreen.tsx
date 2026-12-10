import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { router } from 'expo-router';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { filterByName, listVerifiedPriests } from '@/data/religious';
import { useCopy } from '@/hooks/useCopy';
import { spacing } from '@/theme';

export function PriestDiscoveryScreen() {
  const t = useCopy();
  const [query, setQuery] = useState('');
  const priests = listVerifiedPriests();
  const visible = useMemo(() => filterByName(priests, query), [priests, query]);

  return (
    <ScreenContainer decoration="quiet" keyboardAvoiding>
      <AppHeader title={t('priests.title')} />
      <AppText tone="secondary">{t('priests.body')}</AppText>
      <View style={styles.search}>
        <AppInput
          label={t('priests.searchLabel')}
          value={query}
          onChangeText={setQuery}
          placeholder={t('priests.searchPlaceholder')}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
      {visible.length === 0 ? (
        <EmptyState
          title={t('priests.emptyTitle')}
          body={t('priests.emptyBody')}
          actionLabel={t('profile.becomePriest')}
          onAction={() => router.push('/priest-apply')}
        />
      ) : (
        visible.map((priest) => (
          <AppText key={priest.id}>
            {priest.name}
          </AppText>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  search: {
    marginTop: spacing.xl,
  },
});

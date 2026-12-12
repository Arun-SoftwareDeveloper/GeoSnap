import React, { useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  filterLanguages,
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  type LanguageCode,
} from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import { languagePreferenceManager } from '../../services/LanguagePreferenceManager';
import { onboardingStateManager } from '../../services/OnboardingStateManager';

interface Props {
  isSettingsMode?: boolean;
  onDone?: () => void;
}

export function LanguageSelectionScreen({ isSettingsMode = false, onDone }: Props) {
  const { tokens } = useTheme();
  const { language, isRTL, t, setLanguage } = useTranslation();
  const [query, setQuery] = useState('');

  const suggested = languagePreferenceManager.getSuggestedLanguage();
  const languages = useMemo(() => filterLanguages(query), [query]);

  const handleSelect = async (code: LanguageCode) => {
    await setLanguage(code);
  };

  const handleContinue = () => {
    if (isSettingsMode && onDone) {
      onDone();
    } else {
      onboardingStateManager.goToStep('appearance');
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <View style={[styles.header, { writingDirection: isRTL ? 'rtl' : 'ltr' }]}>
        <Text style={[styles.title, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('language.title')}
        </Text>
        <Text style={[styles.subtitle, { color: tokens.textSecondary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('language.subtitle')}
        </Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('language.searchPlaceholder')}
          placeholderTextColor={tokens.textSecondary}
          accessibilityLabel={t('language.searchPlaceholder')}
          style={[
            styles.searchInput,
            {
              backgroundColor: tokens.bgSurface,
              color: tokens.textPrimary,
              borderColor: tokens.borderSubtle,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        />

        {/* Live Interface Preview */}
        <View
          style={[
            styles.previewCard,
            { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle },
          ]}
        >
          <Text style={[styles.previewLabel, { color: tokens.brandPrimary }]}>
            {t('language.previewLabel')}
          </Text>
          <Text style={[styles.previewText, { color: tokens.textPrimary }]}>
            {t('language.previewSample')}
          </Text>
        </View>
      </View>

      <FlatList
        data={languages}
        keyExtractor={(item) => item.code}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
            {t('language.emptySearch')}
          </Text>
        }
        renderItem={({ item }) => {
          const selected = item.code === language;
          const isSuggested = item.code === suggested;
          return (
            <TouchableOpacity
              onPress={() => void handleSelect(item.code)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[
                styles.langRow,
                {
                  backgroundColor: selected ? tokens.brandPrimaryMuted : tokens.bgSurface,
                  borderColor: selected ? tokens.brandPrimary : tokens.borderSubtle,
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.nativeName, { color: tokens.textPrimary }]}>
                  {item.nativeName}
                </Text>
                <Text style={[styles.englishName, { color: tokens.textSecondary }]}>
                  {item.englishName}
                  {isSuggested ? ` • ${t('common.suggested')}` : ''}
                </Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  { borderColor: selected ? tokens.brandPrimary : tokens.borderSubtle },
                ]}
              >
                {selected && (
                  <View style={[styles.radioInner, { backgroundColor: tokens.brandPrimary }]} />
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={[styles.footer, { borderTopColor: tokens.divider, backgroundColor: tokens.bgCanvas }]}>
        <TouchableOpacity
          onPress={handleContinue}
          style={[styles.continueBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
        >
          <Text style={[styles.continueText, { color: tokens.buttonPrimaryText }]}>
            {isSettingsMode ? t('common.save') : t('common.continue')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { padding: GEOSNAP_SPACING.lg, gap: GEOSNAP_SPACING.sm },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  searchInput: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    marginTop: 4,
  },
  previewCard: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    padding: GEOSNAP_SPACING.md,
    marginTop: 4,
  },
  previewLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  previewText: { fontSize: 13, fontWeight: '600', marginTop: 4 },
  listContent: { paddingHorizontal: GEOSNAP_SPACING.lg, paddingBottom: 24, gap: 8 },
  langRow: {
    borderWidth: 1.5,
    borderRadius: GEOSNAP_RADIUS.md,
    padding: GEOSNAP_SPACING.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  nativeName: { fontSize: 16, fontWeight: '700' },
  englishName: { fontSize: 12, marginTop: 2 },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 12, height: 12, borderRadius: 6 },
  emptyText: { textAlign: 'center', marginTop: 24, fontSize: 14 },
  footer: { padding: GEOSNAP_SPACING.lg, borderTopWidth: 1 },
  continueBtn: {
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  continueText: { fontSize: 15, fontWeight: '700' },
});

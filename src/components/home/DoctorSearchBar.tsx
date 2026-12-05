import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { VoiceSearchButton } from '@/components/ui/VoiceSearchButton';
import { HOME_SEARCH_CONTENT } from '@/constants/home-content';
import { theme } from '@/theme';

export interface DoctorSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitSearch?: (query: string) => void;
}

/**
 * Rounded doctor discovery search bar anchored cleanly below the Hero section.
 * Uses exact placeholder: "Search doctors, specialties, clinics..."
 */
export function DoctorSearchBar({ value, onChangeText, onSubmitSearch }: DoctorSearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);

  function handleSubmit() {
    onSubmitSearch?.(value.trim());
  }

  return (
    <View style={[styles.container, isFocused && styles.containerFocused]}>
      <View style={styles.leadingIcon}>
        <Icon name="search" size={theme.layout.iconSize.md} color={theme.colors.textSecondary} />
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={HOME_SEARCH_CONTENT.placeholder}
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel={HOME_SEARCH_CONTENT.accessibilityLabel}
        returnKeyType="search"
        onSubmitEditing={handleSubmit}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        autoCorrect={false}
        style={styles.input}
      />

      <VoiceSearchButton
        size="sm"
        onPartialTranscript={onChangeText}
        onFinalTranscript={(spoken) => {
          onChangeText(spoken);
          onSubmitSearch?.(spoken);
        }}
      />

      <Pressable
        onPress={handleSubmit}
        accessibilityRole="button"
        accessibilityLabel="Search doctors"
        hitSlop={4}
        style={({ pressed }) => [styles.searchButton, pressed && styles.searchButtonPressed]}>
        <Icon name="search" size={18} color={theme.colors.textInverse} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.xs,
    gap: theme.spacing.sm,
    ...theme.shadows.card,
  },
  containerFocused: {
    borderWidth: theme.layout.borderWidthFocus,
    borderColor: theme.colors.borderFocus,
  },
  leadingIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minHeight: theme.layout.minTouchTarget,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textPrimary,
    paddingVertical: theme.spacing.sm,
  },
  searchButton: {
    width: 42,
    height: 42,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
});

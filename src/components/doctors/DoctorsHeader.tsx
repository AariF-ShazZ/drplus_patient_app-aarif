import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/ui/BrandMark';
import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

export interface DoctorsHeaderProps {
  /** Selected location, e.g. "Banjara Hills, Hyderabad". Only the city is shown in the pill. */
  location: string;
  /** Show the location pill (phones). On wider screens the location lives in the search bar. */
  showLocation: boolean;
  onLocationPress: () => void;
  onProfilePress: () => void;
  onLogoPress: () => void;
}

/**
 * Compact top bar for Find Doctors: brand + location pill + profile.
 * Matches the website's mobile header.
 */
export function DoctorsHeader({
  location,
  showLocation,
  onLocationPress,
  onProfilePress,
  onLogoPress,
}: DoctorsHeaderProps) {
  const insets = useSafeAreaInsets();
  const city = location.split(',').pop()?.trim() ?? location;

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable onPress={onLogoPress} accessibilityRole="link" accessibilityLabel="DrPlus home">
          <BrandMark variant="tile" />
        </Pressable>

        <View style={styles.actions}>
          {showLocation ? (
            <Pressable
              onPress={onLocationPress}
              accessibilityRole="button"
              accessibilityLabel={`Location: ${location}. Change location`}
              style={({ pressed }) => [styles.locationPill, pressed && styles.pressed]}>
              <Icon name="map-pin" size={18} color={theme.colors.primary} />
              <Text style={styles.locationText} numberOfLines={1}>
                {city}
              </Text>
              <Icon name="chevron-down" size={16} color={theme.colors.textSecondary} />
            </Pressable>
          ) : null}

          <Pressable
            onPress={onProfilePress}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Icon name="user" size={theme.layout.iconSize.lg} color={theme.colors.primary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.borderLight,
  },
  bar: {
    height: theme.layout.headerHeight + theme.spacing.xs,
    maxWidth: theme.layout.maxWideContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flexShrink: 1,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    height: 40,
    maxWidth: 190,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  locationText: {
    flexShrink: 1,
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  iconButton: {
    width: theme.layout.minTouchTarget,
    height: theme.layout.minTouchTarget,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});

import { router } from 'expo-router';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import { VoiceSearchButton } from '@/components/ui/VoiceSearchButton';
import { theme } from '@/theme';

export interface DiscoveryHeroProps {
  query: string;
  onQueryChange: (value: string) => void;
  location: string;
  onLocationPress: () => void;
  /** `true` on tablet/desktop: shows breadcrumb, trust badges, location select, and Search button. */
  wide: boolean;
  /** `true` on desktop only: shows the "Verified doctors / Instant booking" badges. */
  showTrustBadges: boolean;
}

/**
 * Title, subtitle, and search bar on a soft teal gradient.
 * Copy is taken from the DrPlus website's Find Doctors page.
 */
export function DiscoveryHero({
  query,
  onQueryChange,
  location,
  onLocationPress,
  wide,
  showTrustBadges,
}: DiscoveryHeroProps) {
  return (
    <View style={styles.hero}>
      <View style={styles.gradient} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="heroGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={theme.colors.primaryLight} />
              <Stop offset="1" stopColor={theme.colors.background} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#heroGradient)" />
        </Svg>
      </View>

      <View style={styles.inner}>
        {wide ? (
          <View style={styles.breadcrumb} accessibilityLabel="Breadcrumb: Home, Find Doctors">
            <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" hitSlop={6}>
              <Text style={styles.crumbLink}>Home</Text>
            </Pressable>
            <Icon name="chevron-right" size={12} color={theme.colors.textMuted} />
            <Text style={styles.crumbLink}>Find Doctors</Text>
          </View>
        ) : null}

        <View style={[styles.titleRow, showTrustBadges && styles.titleRowDesktop]}>
          <View style={styles.titleBlock}>
            <Text style={[styles.title, wide && styles.titleWide]}>
              Find the Right Doctor for Your Health
            </Text>
            <Text style={[styles.subtitle, wide && styles.subtitleWide]}>
              Discover experienced, verified specialists and book your consultation with confidence.
            </Text>
          </View>

          {showTrustBadges ? (
            <View style={styles.trustRow}>
              <View style={styles.trustItem}>
                <Icon name="shield" size={16} color={theme.colors.primary} />
                <Text style={styles.trustText}>Verified doctors</Text>
              </View>
              <View style={styles.trustItem}>
                <Icon name="calendar" size={16} color={theme.colors.primary} />
                <Text style={styles.trustText}>Instant booking</Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.searchBar}>
          <View style={styles.searchField}>
            <Icon name="search" size={19} color={theme.colors.primary} />
            <TextInput
              value={query}
              onChangeText={onQueryChange}
              placeholder="Search doctors, specialties, or clinics..."
              placeholderTextColor={theme.colors.textMuted}
              accessibilityLabel="Search doctors, specialties, or clinics"
              returnKeyType="search"
              autoCorrect={false}
              onSubmitEditing={() => Keyboard.dismiss()}
              style={styles.input}
            />
            {query !== '' ? (
              <Pressable
                onPress={() => onQueryChange('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
                style={styles.clearButton}>
                <Icon name="close" size={14} color={theme.colors.textSecondary} />
              </Pressable>
            ) : null}
            <VoiceSearchButton
              size="sm"
              onPartialTranscript={onQueryChange}
              onFinalTranscript={(spoken) => {
                onQueryChange(spoken);
                Keyboard.dismiss();
              }}
            />
          </View>

          {wide ? (
            <>
              <View style={styles.divider} />

              <Pressable
                onPress={onLocationPress}
                accessibilityRole="button"
                accessibilityLabel={`Location: ${location}. Change location`}
                style={({ pressed }) => [styles.locationTrigger, pressed && styles.pressed]}>
                <Icon name="map-pin" size={17} color={theme.colors.primary} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {location}
                </Text>
                <Icon name="chevron-down" size={15} color={theme.colors.textSecondary} />
              </Pressable>

              <Pressable
                onPress={() => Keyboard.dismiss()}
                accessibilityRole="button"
                accessibilityLabel="Search"
                style={({ pressed }) => [styles.searchButton, pressed && styles.searchButtonPressed]}>
                <Text style={styles.searchButtonText}>Search</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
    overflow: 'hidden',
  },
  gradient: {
    ...StyleSheet.absoluteFill,
  },
  inner: {
    width: '100%',
    maxWidth: theme.layout.maxWideContentWidth,
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingVertical: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  crumbLink: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  titleRow: {
    gap: theme.spacing.md,
  },
  titleRowDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flexShrink: 1,
    gap: theme.spacing.xs,
  },
  title: {
    ...theme.typography.variants.screenTitle,
    fontSize: theme.typography.fontSize.xl,
    lineHeight: theme.typography.lineHeight.xl,
    color: theme.colors.textPrimary,
  },
  titleWide: {
    fontSize: theme.typography.fontSize.xxxl,
    lineHeight: theme.typography.lineHeight.xxxl,
  },
  subtitle: {
    ...theme.typography.variants.bodySecondary,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.md,
    color: theme.colors.textSecondary,
  },
  subtitleWide: {
    fontSize: theme.typography.fontSize.lg,
    lineHeight: theme.typography.lineHeight.lg,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xl,
    paddingBottom: theme.spacing.xs,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  trustText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
  },
  searchField: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: theme.layout.borderWidth,
    height: 28,
    backgroundColor: theme.colors.border,
  },
  locationTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    maxWidth: 260,
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
  },
  locationText: {
    flexShrink: 1,
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  searchButton: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  searchButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.75,
  },
});

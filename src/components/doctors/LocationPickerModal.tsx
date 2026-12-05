import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { LOCATION_OPTIONS } from '@/constants/doctors-filters';
import type { GeoCoordinates } from '@/services/location';
import { theme } from '@/theme';

export interface LocationPickerModalProps {
  readonly visible: boolean;
  readonly selectedLabel: string;
  readonly isLiveGps: boolean;
  readonly isDetecting: boolean;
  readonly coords: GeoCoordinates;
  readonly errorMessage: string | null;
  readonly onDetectGps: () => void;
  readonly onSelectArea: (area: string) => void;
  readonly onClose: () => void;
}

/**
 * Location chooser modal combining:
 * 1. "Use My Current Location (GPS)" via `expo-location`
 * 2. Quick-select city areas fallback
 */
export function LocationPickerModal({
  visible,
  selectedLabel,
  isLiveGps,
  isDetecting,
  coords,
  errorMessage,
  onDetectGps,
  onSelectArea,
  onClose,
}: LocationPickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Your Location</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              style={styles.closeBtn}>
              <Icon name="close" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.gpsSection}>
            <Pressable
              disabled={isDetecting}
              onPress={onDetectGps}
              accessibilityRole="button"
              accessibilityLabel="Use my current GPS location"
              style={({ pressed }) => [
                styles.gpsButton,
                isLiveGps && styles.gpsButtonActive,
                pressed && !isDetecting && styles.pressed,
              ]}>
              <View style={[styles.gpsIconCircle, isLiveGps && styles.gpsIconCircleActive]}>
                {isDetecting ? (
                  <ActivityIndicator
                    size="small"
                    color={isLiveGps ? theme.colors.textInverse : theme.colors.primary}
                  />
                ) : (
                  <Icon
                    name="locate"
                    size={18}
                    color={isLiveGps ? theme.colors.textInverse : theme.colors.primary}
                  />
                )}
              </View>

              <View style={styles.gpsTextCol}>
                <Text style={[styles.gpsTitle, isLiveGps && styles.gpsTitleActive]}>
                  {isDetecting
                    ? 'Detecting your GPS location...'
                    : isLiveGps
                      ? 'Using Current GPS Location'
                      : 'Use My Current Location'}
                </Text>
                <Text style={styles.gpsSubtitle} numberOfLines={1}>
                  {isLiveGps
                    ? `${selectedLabel} (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})`
                    : 'Allow GPS to find nearest clinics & live map routes'}
                </Text>
              </View>

              {isLiveGps && !isDetecting ? (
                <Icon name="check" size={17} color={theme.colors.primary} />
              ) : null}
            </Pressable>

            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Icon name="info" size={14} color={theme.colors.warningDark} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.sectionCaption}>POPULAR AREAS</Text>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {LOCATION_OPTIONS.map((area) => {
              const selected = !isLiveGps && selectedLabel === area;
              return (
                <Pressable
                  key={area}
                  onPress={() => {
                    onSelectArea(area);
                    onClose();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={({ pressed }) => [
                    styles.areaRow,
                    selected && styles.areaRowSelected,
                    pressed && styles.pressed,
                  ]}>
                  <Icon
                    name="map-pin"
                    size={16}
                    color={selected ? theme.colors.primary : theme.colors.textSecondary}
                  />
                  <Text style={[styles.areaText, selected && styles.areaTextSelected]}>{area}</Text>
                  {selected ? (
                    <Icon name="check" size={16} color={theme.colors.primary} />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.overlay,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '84%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    ...theme.shadows.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsSection: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.borderLight,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  gpsButtonActive: {
    backgroundColor: theme.colors.primaryLight,
  },
  gpsIconCircle: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsIconCircleActive: {
    backgroundColor: theme.colors.primary,
  },
  gpsTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  gpsTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
  gpsTitleActive: {
    color: theme.colors.primaryDark,
  },
  gpsSubtitle: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningLight,
  },
  errorText: {
    flex: 1,
    ...theme.typography.variants.caption,
    color: theme.colors.warningDark,
  },
  sectionCaption: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textMuted,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xs,
  },
  list: {
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: 46,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  areaRowSelected: {
    backgroundColor: theme.colors.primaryLight,
  },
  areaText: {
    flex: 1,
    ...theme.typography.variants.body,
    color: theme.colors.textPrimary,
  },
  areaTextSelected: {
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primaryDark,
  },
  pressed: {
    opacity: 0.82,
  },
});

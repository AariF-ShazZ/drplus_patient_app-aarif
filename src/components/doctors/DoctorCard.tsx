import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { Doctor } from '@/types/doctors';

import {
  AvailabilityLine,
  ClinicInfo,
  ConsultationModeTags,
  DoctorIdentity,
  formatInr,
} from './DoctorCardParts';

export interface DoctorCardProps {
  doctor: Doctor;
  onBookAppointment?: (doctor: Doctor) => void;
  onViewProfile?: (doctor: Doctor) => void;
}

/**
 * Doctor directory card with 3 responsive layouts (same as the website):
 * - mobile  (< 768):  vertical stack — identity, clinic box, fee + actions footer
 * - tablet  (768+):   identity + fee/book on top, clinic strip below
 * - desktop (1024+):  3 horizontal zones — identity | clinic | fee + actions
 */
export function DoctorCard({ doctor, onBookAppointment, onViewProfile }: DoctorCardProps) {
  const { isMobile, isTablet } = useBreakpoint();

  const book = () => onBookAppointment?.(doctor);
  const profile = () => onViewProfile?.(doctor);

  if (isMobile) {
    return (
      <View style={styles.card}>
        <View style={styles.mobileBody}>
          <Pressable
            onPress={profile}
            accessibilityRole="button"
            accessibilityLabel={`Open profile of ${doctor.fullName}`}>
            <DoctorIdentity doctor={doctor} portrait={{ width: 64, height: 76 }} compact />
          </Pressable>

          <View style={styles.clinicBox}>
            <ClinicInfo doctor={doctor} />
            <ConsultationModeTags modes={doctor.consultationModes} />
            <AvailabilityLine doctor={doctor} />
          </View>

          <View style={styles.mobileFooter}>
            <View>
              <Text style={styles.feeCaption}>Fee</Text>
              <Text style={styles.feeMobile}>{formatInr(doctor.feeInr)}</Text>
            </View>
            <Pressable
              onPress={profile}
              accessibilityRole="link"
              accessibilityLabel={`View profile of ${doctor.fullName}`}
              hitSlop={8}
              style={styles.profileLinkMobile}>
              <Text style={styles.profileLinkText}>Profile</Text>
            </Pressable>
            <BookButton onPress={book} doctorName={doctor.fullName} style={styles.bookMobile} />
          </View>
        </View>
      </View>
    );
  }

  if (isTablet) {
    return (
      <View style={styles.card}>
        <View style={styles.tabletTop}>
          <Pressable
            onPress={profile}
            accessibilityRole="button"
            accessibilityLabel={`Open profile of ${doctor.fullName}`}
            style={styles.identityTapArea}>
            <DoctorIdentity doctor={doctor} portrait={{ width: 72, height: 84 }} compact />
          </Pressable>

          <View style={styles.tabletFee}>
            <Text style={styles.feeCaption}>Consultation fee</Text>
            <Text style={styles.feeLarge}>{formatInr(doctor.feeInr)}</Text>
            <BookButton onPress={book} doctorName={doctor.fullName} style={styles.bookFull} />
            <Pressable
              onPress={profile}
              accessibilityRole="link"
              accessibilityLabel={`View profile of ${doctor.fullName}`}
              hitSlop={8}
              style={styles.viewProfileRow}>
              <Text style={styles.profileLinkText}>View Profile</Text>
              <Icon name="chevron-right" size={14} color={theme.colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.tabletStrip}>
          <View style={styles.tabletClinic}>
            <ClinicInfo doctor={doctor} />
          </View>
          <ConsultationModeTags modes={doctor.consultationModes} />
          <View style={styles.stripDivider} />
          <AvailabilityLine doctor={doctor} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.desktopRow}>
        <Pressable
          onPress={profile}
          accessibilityRole="button"
          accessibilityLabel={`Open profile of ${doctor.fullName}`}
          style={styles.zoneIdentity}>
          <DoctorIdentity doctor={doctor} portrait={{ width: 80, height: 96 }} compact={false} />
        </Pressable>

        <View style={styles.zoneClinic}>
          <ClinicInfo doctor={doctor} />
          <ConsultationModeTags modes={doctor.consultationModes} />
          <AvailabilityLine doctor={doctor} />
        </View>

        <View style={styles.zoneFee}>
          <Text style={styles.feeCaption}>Consultation fee</Text>
          <Text style={styles.feeLarge}>{formatInr(doctor.feeInr)}</Text>
          <BookButton onPress={book} doctorName={doctor.fullName} style={styles.bookFull} />
          <Pressable
            onPress={profile}
            accessibilityRole="link"
            accessibilityLabel={`View profile of ${doctor.fullName}`}
            hitSlop={8}
            style={styles.viewProfileRow}>
            <Text style={styles.profileLinkText}>View Profile</Text>
            <Icon name="chevron-right" size={14} color={theme.colors.primary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function BookButton({
  onPress,
  doctorName,
  style,
}: {
  onPress: () => void;
  doctorName: string;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Book appointment with ${doctorName}`}
      style={({ pressed }) => [styles.bookButton, style, pressed && styles.bookButtonPressed]}>
      <Text style={styles.bookButtonText}>Book Appointment</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },

  // Mobile
  mobileBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  clinicBox: {
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  mobileFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  profileLinkMobile: {
    marginLeft: 'auto',
    minHeight: theme.layout.minTouchTarget,
    justifyContent: 'center',
  },
  bookMobile: {
    flexShrink: 1,
    minWidth: 150,
    flexGrow: 1,
    maxWidth: 240,
  },
  feeMobile: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },

  // Tablet
  tabletTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
    padding: theme.spacing.lg,
  },
  identityTapArea: {
    flex: 1,
    minWidth: 0,
  },
  tabletFee: {
    width: 176,
    alignItems: 'flex-end',
    gap: 2,
  },
  tabletStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  tabletClinic: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 220,
  },
  stripDivider: {
    width: theme.layout.borderWidth,
    height: 20,
    backgroundColor: theme.colors.border,
  },

  // Desktop
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: theme.spacing.lg,
    minHeight: 144,
  },
  zoneIdentity: {
    flex: 1.45,
    justifyContent: 'center',
    paddingRight: theme.spacing.lg,
    minWidth: 0,
  },
  zoneClinic: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderLeftWidth: theme.layout.borderWidth,
    borderLeftColor: theme.colors.border,
    minWidth: 0,
  },
  zoneFee: {
    width: 172,
    justifyContent: 'center',
    paddingLeft: theme.spacing.lg,
    borderLeftWidth: theme.layout.borderWidth,
    borderLeftColor: theme.colors.border,
    gap: 2,
  },
  viewProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },

  // Shared
  feeCaption: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  feeLarge: {
    ...theme.typography.variants.screenTitle,
    fontSize: theme.typography.fontSize.xl,
    lineHeight: theme.typography.lineHeight.xl,
    color: theme.colors.textPrimary,
  },
  profileLinkText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  bookButton: {
    minHeight: theme.layout.buttonHeight,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  bookButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  bookFull: {
    alignSelf: 'stretch',
    marginTop: theme.spacing.sm,
  },
});

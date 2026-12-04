import { StyleSheet, Text, View } from 'react-native';

import { StarIcon, VerifiedBadge } from '@/components/doctors/DoctorBadges';
import { DoctorPortrait } from '@/components/doctors/DoctorPortrait';
import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { AvailabilityColor, DoctorProfileDetail } from '@/types/doctors';

export interface DoctorHeroSummaryCardProps {
  doctor: DoctorProfileDetail;
}

const AVAILABILITY_PILL_STYLES: Record<
  AvailabilityColor,
  { bg: string; border: string; text: string; dot: string }
> = {
  GREEN: {
    bg: theme.colors.successLight,
    border: theme.colors.success,
    text: theme.colors.successDark,
    dot: theme.colors.success,
  },
  AMBER: {
    bg: theme.colors.warningLight,
    border: theme.colors.warning,
    text: theme.colors.warningDark,
    dot: theme.colors.warning,
  },
  GREY: {
    bg: theme.colors.surfaceSecondary,
    border: theme.colors.border,
    text: theme.colors.textSecondary,
    dot: theme.colors.textMuted,
  },
};

/**
 * Top overview hero card on the Doctor Details screen:
 * portrait, verified badge, specialty, availability pill, mode chips, and 3-column metrics strip.
 */
export function DoctorHeroSummaryCard({ doctor }: DoctorHeroSummaryCardProps) {
  const { isMobile } = useBreakpoint();
  const availPalette = AVAILABILITY_PILL_STYLES[doctor.availability.statusColor];

  return (
    <View style={styles.card}>
      <View style={[styles.topRow, isMobile && styles.topRowMobile]}>
        <DoctorPortrait
          src={doctor.profileImage}
          name={doctor.fullName}
          width={isMobile ? 84 : 112}
          height={isMobile ? 100 : 132}
        />

        <View style={styles.infoColumn}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, !isMobile && styles.nameWide]}>{doctor.fullName}</Text>
            {doctor.verified ? (
              <View style={styles.verifiedWrap}>
                <VerifiedBadge size={16} />
                <Text style={styles.verifiedLabel}>Verified</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.designation}>{doctor.designation}</Text>
          <Text style={styles.specialtyMeta}>
            {doctor.specialization} · {doctor.experienceDescription}
          </Text>

          <View style={styles.badgesRow}>
            <View
              style={[
                styles.availPill,
                { backgroundColor: availPalette.bg, borderColor: availPalette.border },
              ]}>
              <View style={[styles.availDot, { backgroundColor: availPalette.dot }]} />
              <Text style={[styles.availText, { color: availPalette.text }]}>
                {doctor.availability.statusLabel}
              </Text>
            </View>

            {doctor.consultationModes.includes('IN_CLINIC') ? (
              <View style={styles.modePill}>
                <Icon name="building" size={13} color={theme.colors.primary} />
                <Text style={styles.modePillText}>In-Clinic</Text>
              </View>
            ) : null}

            {doctor.consultationModes.includes('VIDEO') ? (
              <View style={styles.modePill}>
                <Icon name="video" size={13} color={theme.colors.primary} />
                <Text style={styles.modePillText}>Video Consult</Text>
              </View>
            ) : null}
          </View>

          {doctor.availability.availabilityMessage ? (
            <Text style={styles.availNote}>{doctor.availability.availabilityMessage}</Text>
          ) : null}
        </View>
      </View>

      {/* 3-Column Highlight Metrics Strip */}
      <View style={styles.metricsStrip}>
        <View style={styles.metricCell}>
          <View style={styles.ratingValueRow}>
            <StarIcon size={15} />
            <Text style={styles.metricValue}>{doctor.rating.avg.toFixed(1)}</Text>
          </View>
          <Text style={styles.metricCaption}>{doctor.rating.count} reviews</Text>
        </View>

        <View style={styles.metricDivider} />

        <View style={styles.metricCell}>
          <Text style={styles.metricValue}>{doctor.experienceYears}+ yrs</Text>
          <Text style={styles.metricCaption}>Experience</Text>
        </View>

        <View style={styles.metricDivider} />

        <View style={styles.metricCell}>
          <Text style={styles.metricValueReg} numberOfLines={1}>
            {doctor.registrationNumber !== '' ? doctor.registrationNumber : 'Verified'}
          </Text>
          <Text style={styles.metricCaption} numberOfLines={1}>
            {doctor.medicalCouncil !== '' ? doctor.medicalCouncil : 'Medical Reg.'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.lg,
  },
  topRowMobile: {
    gap: theme.spacing.md,
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
    gap: theme.spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  name: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  nameWide: {
    fontSize: theme.typography.fontSize.xxl,
    lineHeight: theme.typography.lineHeight.xxl,
  },
  verifiedWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedLabel: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  designation: {
    ...theme.typography.variants.body,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  specialtyMeta: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  availPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
  },
  availDot: {
    width: 8,
    height: 8,
    borderRadius: theme.radius.pill,
  },
  availText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  modePillText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  availNote: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    gap: 2,
  },
  metricDivider: {
    width: theme.layout.borderWidth,
    backgroundColor: theme.colors.border,
  },
  ratingValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricValue: {
    ...theme.typography.variants.cardTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  metricValueReg: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  metricCaption: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});

import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';
import type { AvailabilityColor, ConsultationMode, Doctor } from '@/types/doctors';

import { StarIcon, VerifiedBadge } from './DoctorBadges';
import { DoctorPortrait } from './DoctorPortrait';

/** `1100` → `₹1,100` */
export function formatInr(amount: number): string {
  return `₹${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

const AVAILABILITY_TEXT: Record<AvailabilityColor, string> = {
  GREEN: theme.colors.successDark,
  AMBER: theme.colors.warningDark,
  GREY: theme.colors.textSecondary,
};

const AVAILABILITY_DOT: Record<AvailabilityColor, string> = {
  GREEN: theme.colors.success,
  AMBER: theme.colors.warning,
  GREY: theme.colors.textMuted,
};

/** Portrait + name, verified seal, designation, specialty · experience, rating. */
export function DoctorIdentity({
  doctor,
  portrait,
  compact,
}: {
  doctor: Doctor;
  portrait: { width: number; height: number };
  /** `true` → "22 yrs exp", `false` → "22 years experience". */
  compact: boolean;
}) {
  const experience = compact
    ? `${String(doctor.experienceYears)} yrs exp`
    : `${String(doctor.experienceYears)} years experience`;

  return (
    <View style={styles.identityRow}>
      <DoctorPortrait
        src={doctor.profileImage}
        name={doctor.fullName}
        width={portrait.width}
        height={portrait.height}
      />

      <View style={styles.identityText}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {doctor.fullName}
          </Text>
          {doctor.verified ? <VerifiedBadge /> : null}
        </View>

        <Text style={styles.designation} numberOfLines={1}>
          {doctor.designation}
        </Text>
        <Text style={styles.specialty} numberOfLines={1}>
          {doctor.specialization} · {experience}
        </Text>

        <View style={styles.ratingRow}>
          <StarIcon />
          <Text style={styles.ratingValue}>{doctor.rating.avg.toFixed(1)}</Text>
          <Text style={styles.ratingCount}>({doctor.rating.count} reviews)</Text>
        </View>
      </View>
    </View>
  );
}

/** Clinic name + "Area, City". */
export function ClinicInfo({ doctor }: { doctor: Doctor }) {
  return (
    <View style={styles.clinicRow}>
      <View style={styles.clinicIconBox}>
        <Icon name="hospital" size={17} color={theme.colors.primary} />
      </View>
      <View style={styles.clinicText}>
        <Text style={styles.clinicName} numberOfLines={1}>
          {doctor.clinic.clinicName}
        </Text>
        <Text style={styles.clinicArea} numberOfLines={1}>
          {doctor.clinic.area}, {doctor.clinic.city}
          {doctor.clinic.distanceKm !== undefined ? ` · ${String(doctor.clinic.distanceKm)} km` : ''}
        </Text>
      </View>
    </View>
  );
}

function ModeTag({ mode }: { mode: ConsultationMode }) {
  return (
    <View style={styles.modeTag}>
      <Icon
        name={mode === 'IN_CLINIC' ? 'building' : 'video'}
        size={13}
        color={theme.colors.primary}
      />
      <Text style={styles.modeTagText}>{mode === 'IN_CLINIC' ? 'In-Clinic' : 'Video Consult'}</Text>
    </View>
  );
}

/** "In-Clinic" / "Video Consult" tags. */
export function ConsultationModeTags({ modes }: { modes: readonly ConsultationMode[] }) {
  return (
    <View style={styles.modeTags}>
      {modes.includes('IN_CLINIC') ? <ModeTag mode="IN_CLINIC" /> : null}
      {modes.includes('VIDEO') ? <ModeTag mode="VIDEO" /> : null}
    </View>
  );
}

/** Coloured dot + status label ("Available Now", "In Consultation"). */
export function AvailabilityLine({ doctor }: { doctor: Doctor }) {
  const { statusLabel, statusColor } = doctor.availability;

  return (
    <View style={styles.availabilityRow}>
      <View style={[styles.availabilityDot, { backgroundColor: AVAILABILITY_DOT[statusColor] }]} />
      <Text style={[styles.availabilityText, { color: AVAILABILITY_TEXT[statusColor] }]}>
        {statusLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  identityRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minWidth: 0,
  },
  identityText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  name: {
    flexShrink: 1,
    ...theme.typography.variants.cardTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  designation: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  specialty: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  ratingValue: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  ratingCount: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  clinicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minWidth: 0,
  },
  clinicIconBox: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clinicText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  clinicName: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  clinicArea: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  modeTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  modeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    height: 28,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  modeTagText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: theme.radius.pill,
  },
  availabilityText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});

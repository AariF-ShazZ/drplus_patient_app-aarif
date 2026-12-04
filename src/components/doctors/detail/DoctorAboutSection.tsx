import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { DoctorProfileDetail } from '@/types/doctors';

export interface DoctorAboutSectionProps {
  doctor: DoctorProfileDetail;
}

/**
 * Overview card: Biography, Specializations, Languages Spoken, Conditions Treated, and Services Offered.
 */
export function DoctorAboutSection({ doctor }: DoctorAboutSectionProps) {
  const { isMobile } = useBreakpoint();
  const hasSpecsOrLangs = doctor.subSpecializations.length > 0 || doctor.languages.length > 0;

  return (
    <View style={styles.card}>
      <View style={styles.introBlock}>
        <Text style={styles.heading}>About {doctor.fullName}</Text>
        {doctor.bio ? <Text style={styles.bioText}>{doctor.bio}</Text> : null}
      </View>

      {hasSpecsOrLangs ? (
        <View style={[styles.dividerBlock, !isMobile && styles.twoColumnRow]}>
          {doctor.subSpecializations.length > 0 ? (
            <View style={[styles.subGroup, !isMobile && styles.halfColumn]}>
              <View style={styles.subHeadingRow}>
                <Icon name="stethoscope" size={15} color={theme.colors.primary} />
                <Text style={styles.subHeading}>SPECIALIZATIONS</Text>
              </View>
              <View style={styles.chipsWrap}>
                {doctor.subSpecializations.map((spec) => (
                  <View key={spec} style={styles.neutralChip}>
                    <Text style={styles.neutralChipText}>{spec}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {doctor.languages.length > 0 ? (
            <View style={[styles.subGroup, !isMobile && styles.halfColumn]}>
              <View style={styles.subHeadingRow}>
                <Icon name="globe" size={15} color={theme.colors.primary} />
                <Text style={styles.subHeading}>LANGUAGES SPOKEN</Text>
              </View>
              <View style={styles.chipsWrap}>
                {doctor.languages.map((lang) => (
                  <View key={lang} style={styles.neutralChip}>
                    <Text style={styles.neutralChipText}>{lang}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      ) : null}

      {doctor.conditionsTreated.length > 0 ? (
        <View style={styles.dividerBlock}>
          <Text style={styles.subHeading}>CONDITIONS TREATED</Text>
          <View style={styles.chipsWrap}>
            {doctor.conditionsTreated.map((condition) => (
              <View key={condition} style={styles.tealChip}>
                <Text style={styles.tealChipText}>{condition}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {doctor.services.length > 0 ? (
        <View style={styles.dividerBlock}>
          <Text style={styles.subHeading}>SERVICES OFFERED</Text>
          <View style={[styles.servicesGrid, !isMobile && styles.twoColumnWrap]}>
            {doctor.services.map((service) => (
              <View
                key={service.serviceId}
                style={[styles.serviceBox, !isMobile && styles.serviceBoxHalf]}>
                <Text style={styles.serviceName}>{service.name}</Text>
                {service.description ? (
                  <Text style={styles.serviceDesc}>{service.description}</Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}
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
  introBlock: {
    gap: theme.spacing.sm,
  },
  heading: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  bioText: {
    ...theme.typography.variants.body,
    color: theme.colors.textSecondary,
  },
  dividerBlock: {
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  twoColumnRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.xl,
  },
  halfColumn: {
    flex: 1,
  },
  subGroup: {
    gap: theme.spacing.sm,
  },
  subHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  subHeading: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  neutralChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  neutralChipText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  tealChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    backgroundColor: theme.colors.primarySoft,
  },
  tealChipText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.primaryDark,
  },
  servicesGrid: {
    gap: theme.spacing.md,
  },
  twoColumnWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceBox: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    gap: 4,
  },
  serviceBoxHalf: {
    width: '48.5%',
  },
  serviceName: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  serviceDesc: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
});

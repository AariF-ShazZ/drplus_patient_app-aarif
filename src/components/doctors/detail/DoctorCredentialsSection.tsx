import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { DoctorProfileDetail } from '@/types/doctors';

export interface DoctorCredentialsSectionProps {
  doctor: DoctorProfileDetail;
}

/**
 * Education & Credentials card: Qualifications, Hospital Affiliations, Awards, Memberships,
 * and Medical Council Verification seal.
 */
export function DoctorCredentialsSection({ doctor }: DoctorCredentialsSectionProps) {
  const { isMobile } = useBreakpoint();

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Education & Credentials</Text>

      <View style={[styles.columns, !isMobile && styles.columnsWide]}>
        {doctor.qualifications.length > 0 ? (
          <View style={[styles.columnStack, !isMobile && styles.halfColumn]}>
            <Text style={styles.subHeading}>QUALIFICATIONS</Text>
            {doctor.qualifications.map((qual, idx) => (
              <View key={`${qual.degree}-${String(idx)}`} style={styles.itemBox}>
                <Text style={styles.itemTitle}>{qual.degree}</Text>
                <Text style={styles.itemSub}>
                  {qual.institution}
                  {qual.year !== null ? ` · ${String(qual.year)}` : ''}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={[styles.columnStack, !isMobile && styles.halfColumn]}>
          <Text style={styles.subHeading}>AFFILIATIONS & RECOGNITION</Text>

          {doctor.hospitalAffiliations.map((aff, idx) => (
            <View key={`${aff.hospitalName}-${String(idx)}`} style={styles.itemBox}>
              <Text style={styles.itemTitle}>{aff.hospitalName}</Text>
              <Text style={styles.itemSub}>{aff.designation}</Text>
            </View>
          ))}

          {doctor.awards.map((award, idx) => (
            <View key={`${award.title}-${String(idx)}`} style={styles.itemBox}>
              <Text style={styles.itemTitle}>{award.title}</Text>
              <Text style={styles.itemSub}>
                {award.organization}
                {award.year !== null ? ` · ${String(award.year)}` : ''}
              </Text>
            </View>
          ))}

          {doctor.memberships.map((membership) => (
            <View key={membership} style={styles.itemBox}>
              <Text style={styles.membershipText}>{membership}</Text>
            </View>
          ))}

          {doctor.registrationNumber ? (
            <View style={styles.regVerifiedBox}>
              <Icon name="shield" size={20} color={theme.colors.primary} />
              <View style={styles.regTextCol}>
                <Text style={styles.regTitle}>
                  {doctor.medicalCouncil || 'Medical Council Verified'}
                </Text>
                <Text style={styles.regSub}>
                  Reg. No: {doctor.registrationNumber} · ID: {doctor.doctorId}
                </Text>
              </View>
            </View>
          ) : null}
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
  heading: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  columns: {
    gap: theme.spacing.lg,
  },
  columnsWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.xl,
  },
  halfColumn: {
    flex: 1,
  },
  columnStack: {
    gap: theme.spacing.sm,
  },
  subHeading: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  itemBox: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    gap: 2,
  },
  itemTitle: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  itemSub: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  membershipText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  regVerifiedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    backgroundColor: theme.colors.primarySoft,
  },
  regTextCol: {
    flex: 1,
    gap: 2,
  },
  regTitle: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primaryDark,
  },
  regSub: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
});

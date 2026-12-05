import { StyleSheet, Text, View } from 'react-native';

import { StarIcon } from '@/components/doctors/DoctorBadges';
import { theme } from '@/theme';

export interface ProfileReviewsSectionProps {
  rating: { readonly avg: number; readonly count: number };
}

/**
 * Patient Ratings summary card adapted directly from `ProfileReviewsSection.tsx`.
 */
export function ProfileReviewsSection({ rating }: ProfileReviewsSectionProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Patient Ratings</Text>
        <Text style={styles.countLabel}>
          {rating.count} verified {rating.count === 1 ? 'review' : 'reviews'}
        </Text>
      </View>

      <View style={styles.summaryBox}>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBaseline}>
            <Text style={styles.scoreNumber}>{rating.avg.toFixed(1)}</Text>
            <Text style={styles.scoreOutOf}>/ 5</Text>
          </View>

          <View style={styles.starsMeta}>
            <View style={styles.starsRow}>
              {Array.from({ length: 5 }, (_, index) => (
                <StarIcon key={index} size={16} />
              ))}
            </View>
            <Text style={styles.basedOn}>
              Based on {rating.count} patient {rating.count === 1 ? 'rating' : 'ratings'}
            </Text>
          </View>
        </View>

        <Text style={styles.placeholderNote}>
          Detailed patient comments will appear once review listings are enabled.
        </Text>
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
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  heading: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  countLabel: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  summaryBox: {
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    gap: theme.spacing.md,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  scoreBaseline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  scoreNumber: {
    ...theme.typography.variants.display,
    fontSize: theme.typography.fontSize.xxxl,
    lineHeight: theme.typography.lineHeight.xxxl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  scoreOutOf: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textMuted,
  },
  starsMeta: {
    flex: 1,
    gap: 4,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  basedOn: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  placeholderNote: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
});

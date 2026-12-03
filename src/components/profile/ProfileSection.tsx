import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon, type IconName } from '@/components/ui/Icon';
import {
  EMPTY_FIELD_PLACEHOLDER,
  GENDER_OPTIONS,
  getInitials,
  PROFILE_COPY,
} from '@/constants/profile-content';
import { theme } from '@/theme';

import {
  AccountBreadcrumbs,
  AccountInfoBanner,
  AccountSelectField,
} from './AccountSharedPrimitives';

export interface ProfileSectionProps {
  fullName: string;
  email: string;
  phone: string;
  verified: boolean;
  onChangeFullName: (name: string) => void;
  onChangePhone: (phone: string) => void;
}

/**
 * Full responsive adaptation of `ProfilePage.tsx` (Screenshot 1):
 * - Hero card with avatar, Verified Account badge, subtitle & decorative medical shapes
 * - Personal Information card with interactive `Edit` / `Done` mode
 * - Contact Information card with interactive `Edit` / `Done` mode
 * - Profile Picture card with initials preview & `Choose File` action
 * - Bottom informational banner
 */
export function ProfileSection({
  fullName,
  email,
  phone,
  verified,
  onChangeFullName,
  onChangePhone,
}: ProfileSectionProps) {
  const { width } = useWindowDimensions();
  const isTwoColFields = width >= 540;
  const isDesktopGrid = width >= 960;

  const [personalEditing, setPersonalEditing] = useState(false);
  const [contactEditing, setContactEditing] = useState(false);
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [photoFeedback, setPhotoFeedback] = useState(false);

  const initials = getInitials(fullName);

  return (
    <View style={styles.section}>
      <AccountBreadcrumbs current="Profile" />
      <Text style={styles.pageTitle}>{PROFILE_COPY.pageTitle}</Text>

      {/* Hero Identity Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroDecor} pointerEvents="none" accessible={false}>
          <Svg width={190} height={150} viewBox="0 0 190 150" fill="none">
            <Circle cx="152" cy="40" r="64" fill={theme.colors.primary} fillOpacity={0.14} />
            <Circle cx="115" cy="132" r="42" fill={theme.colors.primary} fillOpacity={0.12} />
            <Path
              d="M150 64s-14-8.5-14-18.5a7.8 7.8 0 0 1 14-4.8 7.8 7.8 0 0 1 14 4.8c0 10-14 18.5-14 18.5z"
              stroke={theme.colors.primary}
              strokeOpacity={0.28}
              strokeWidth={2.5}
            />
            <Path
              d="M92 48v16M84 56h16"
              stroke={theme.colors.primary}
              strokeOpacity={0.25}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <View style={styles.heroContentRow}>
          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>{initials}</Text>
          </View>

          <View style={styles.heroTextGroup}>
            <Text style={styles.heroName}>{fullName}</Text>

            {verified ? (
              <View style={styles.verifiedBadge}>
                <Icon name="check" size={13} color={theme.colors.success} strokeWidth={2.5} />
                <Text style={styles.verifiedText}>{PROFILE_COPY.verifiedBadge}</Text>
              </View>
            ) : null}

            <Text style={styles.heroSubtitle}>{PROFILE_COPY.heroSubtitle}</Text>
          </View>
        </View>
      </View>

      {/* Responsive Content Grid */}
      <View style={[styles.mainGrid, isDesktopGrid && styles.mainGridDesktop]}>
        <View style={[styles.leftStack, isDesktopGrid && styles.leftStackDesktop]}>
          {/* Personal Information Card */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardTitleGroup}>
                <Icon name="user" size={18} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>{PROFILE_COPY.personalTitle}</Text>
              </View>

              <Pressable
                onPress={() => setPersonalEditing((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  personalEditing ? 'Done editing personal information' : 'Edit personal information'
                }
                style={({ pressed }) => [
                  personalEditing ? styles.doneButton : styles.editButton,
                  pressed && styles.pressedOpacity,
                ]}>
                {!personalEditing ? (
                  <Icon name="pencil" size={14} color={theme.colors.primary} />
                ) : null}
                <Text style={personalEditing ? styles.doneButtonText : styles.editButtonText}>
                  {personalEditing ? 'Done' : 'Edit'}
                </Text>
              </Pressable>
            </View>

            {personalEditing ? (
              <View style={styles.editFieldsStack}>
                <EditableField
                  label="Full Name"
                  value={fullName}
                  onChangeText={onChangeFullName}
                  placeholder="Full Name"
                />
                <EditableField
                  label="Email Address"
                  value={email}
                  editable={false}
                  placeholder="Email Address"
                />
                <AccountSelectField
                  label="Gender"
                  value={gender}
                  options={GENDER_OPTIONS}
                  onChange={setGender}
                />
                <EditableField
                  label="Date of Birth"
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                  placeholder="YYYY-MM-DD"
                />
              </View>
            ) : (
              <View style={[styles.fieldsGrid, isTwoColFields && styles.fieldsGridTwoCol]}>
                <ProfileInfoItem
                  icon="user"
                  label="Full Name"
                  value={fullName}
                  halfWidth={isTwoColFields}
                />
                <ProfileInfoItem
                  icon="mail"
                  label="Email Address"
                  value={email}
                  halfWidth={isTwoColFields}
                />
                <ProfileInfoItem
                  icon="heart"
                  label="Gender"
                  value={gender}
                  halfWidth={isTwoColFields}
                />
                <ProfileInfoItem
                  icon="calendar"
                  label="Date of Birth"
                  value={dateOfBirth}
                  halfWidth={isTwoColFields}
                />
              </View>
            )}
          </View>

          {/* Contact Information Card */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardTitleGroup}>
                <Icon name="phone" size={18} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>{PROFILE_COPY.contactTitle}</Text>
              </View>

              <Pressable
                onPress={() => setContactEditing((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  contactEditing ? 'Done editing contact information' : 'Edit contact information'
                }
                style={({ pressed }) => [
                  contactEditing ? styles.doneButton : styles.editButton,
                  pressed && styles.pressedOpacity,
                ]}>
                {!contactEditing ? (
                  <Icon name="pencil" size={14} color={theme.colors.primary} />
                ) : null}
                <Text style={contactEditing ? styles.doneButtonText : styles.editButtonText}>
                  {contactEditing ? 'Done' : 'Edit'}
                </Text>
              </Pressable>
            </View>

            {contactEditing ? (
              <View style={styles.editFieldsStack}>
                <EditableField
                  label="Phone Number"
                  value={phone}
                  onChangeText={onChangePhone}
                  keyboardType="phone-pad"
                  placeholder="Phone Number"
                />
                <EditableField
                  label="Address"
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Street, City, State"
                />
              </View>
            ) : (
              <View style={[styles.fieldsGrid, isTwoColFields && styles.fieldsGridTwoCol]}>
                <ProfileInfoItem
                  icon="phone"
                  label="Phone Number"
                  value={phone}
                  halfWidth={isTwoColFields}
                />
                <ProfileInfoItem
                  icon="map-pin"
                  label="Address"
                  value={address}
                  halfWidth={isTwoColFields}
                />
              </View>
            )}
          </View>
        </View>

        {/* Profile Picture Card */}
        <View style={[styles.card, styles.pictureCard, isDesktopGrid && styles.pictureCardDesktop]}>
          <View style={styles.cardTitleGroupSelfStart}>
            <Icon name="image" size={18} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>{PROFILE_COPY.pictureTitle}</Text>
          </View>

          <View style={styles.largePhotoCircle}>
            <Text style={styles.largePhotoInitials}>{initials}</Text>
          </View>

          <View style={styles.uploadTextCol}>
            <Text style={styles.uploadTitle}>{PROFILE_COPY.uploadTitle}</Text>
            <Text style={styles.uploadHint}>{PROFILE_COPY.uploadHint}</Text>
          </View>

          <Pressable
            onPress={() => setPhotoFeedback(true)}
            accessibilityRole="button"
            accessibilityLabel={PROFILE_COPY.chooseFileLabel}
            style={({ pressed }) => [styles.chooseFileButton, pressed && styles.pressedOpacity]}>
            <Icon name="upload" size={15} color={theme.colors.primary} />
            <Text style={styles.chooseFileText}>{PROFILE_COPY.chooseFileLabel}</Text>
          </Pressable>

          {photoFeedback ? (
            <Text style={styles.photoFeedbackNote}>
              Photo picker will be connected with profile upload API.
            </Text>
          ) : null}
        </View>
      </View>

      <AccountInfoBanner message={PROFILE_COPY.infoNote} />
    </View>
  );
}

function ProfileInfoItem({
  icon,
  label,
  value,
  halfWidth,
}: {
  icon: IconName;
  label: string;
  value: string;
  halfWidth: boolean;
}) {
  const displayValue = value.trim() === '' ? EMPTY_FIELD_PLACEHOLDER : value;

  return (
    <View style={[styles.fieldRow, halfWidth && styles.fieldRowHalf]}>
      <View style={styles.fieldIconCircle}>
        <Icon name={icon} size={16} color={theme.colors.primary} />
      </View>
      <View style={styles.fieldMeta}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={styles.fieldValue}>{displayValue}</Text>
      </View>
    </View>
  );
}

function EditableField({
  label,
  value,
  onChangeText,
  placeholder,
  editable = true,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
}) {
  return (
    <View style={styles.editFieldGroup}>
      <Text style={styles.editFieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        editable={editable}
        keyboardType={keyboardType}
        accessibilityLabel={label}
        style={[styles.editInput, !editable && styles.editInputReadOnly]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.lg,
  },
  pageTitle: {
    ...theme.typography.variants.screenTitle,
    color: theme.colors.textPrimary,
  },
  heroCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xl,
    overflow: 'hidden',
    position: 'relative',
    ...theme.shadows.card,
  },
  heroDecor: {
    position: 'absolute',
    top: -12,
    right: -12,
  },
  heroContentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.lg,
    zIndex: 1,
  },
  heroAvatar: {
    width: 76,
    height: 76,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primarySoft,
    borderWidth: 3,
    borderColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAvatarText: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.xxl,
    lineHeight: theme.typography.lineHeight.xxl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  heroTextGroup: {
    flex: 1,
    minWidth: 200,
    gap: theme.spacing.xs,
  },
  heroName: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  verifiedBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.pill,
  },
  verifiedText: {
    ...theme.typography.variants.caption,
    color: theme.colors.success,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  heroSubtitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xxs,
  },
  mainGrid: {
    gap: theme.spacing.lg,
  },
  mainGridDesktop: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  leftStack: {
    gap: theme.spacing.lg,
  },
  leftStackDesktop: {
    flex: 2,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flex: 1,
  },
  cardTitleGroupSelfStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    alignSelf: 'flex-start',
  },
  cardTitle: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: theme.layout.buttonHeightSm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  editButtonText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  doneButton: {
    minHeight: theme.layout.buttonHeightSm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    ...theme.typography.variants.label,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  pressedOpacity: {
    opacity: 0.8,
  },
  fieldsGrid: {
    gap: theme.spacing.md,
  },
  fieldsGridTwoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: theme.spacing.lg,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  fieldRowHalf: {
    width: '48%',
  },
  fieldIconCircle: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  fieldMeta: {
    flex: 1,
    gap: 2,
  },
  fieldLabel: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  fieldValue: {
    ...theme.typography.variants.body,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  editFieldsStack: {
    gap: theme.spacing.md,
  },
  editFieldGroup: {
    gap: theme.spacing.xs,
  },
  editFieldLabel: {
    ...theme.typography.variants.label,
    color: theme.colors.textPrimary,
  },
  editInput: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textPrimary,
  },
  editInputReadOnly: {
    backgroundColor: theme.colors.surfaceSecondary,
    color: theme.colors.textSecondary,
  },
  pictureCard: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pictureCardDesktop: {
    flex: 1,
  },
  largePhotoCircle: {
    width: 116,
    height: 116,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: theme.spacing.xs,
  },
  largePhotoInitials: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.xxxl,
    lineHeight: theme.typography.lineHeight.xxxl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  uploadTextCol: {
    alignItems: 'center',
    gap: 2,
  },
  uploadTitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  uploadHint: {
    ...theme.typography.variants.caption,
    color: theme.colors.textMuted,
  },
  chooseFileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chooseFileText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  photoFeedbackNote: {
    ...theme.typography.variants.caption,
    color: theme.colors.primary,
    textAlign: 'center',
  },
});

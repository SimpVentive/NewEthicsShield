import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IndianRupee, Users, ShieldAlert, Lock, AlertTriangle, MoreHorizontal, ChevronRight, ArrowDownToLine, TriangleAlert, Zap, LockKeyhole, ShieldCheck, Building2, Wind, Flame, Truck, Webhook, DoorClosed, Package, FlameKindling, Droplet, Ear, Shovel, Sparkles, Settings, Laptop, CheckSquare, Square } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint } from '@/contexts/ComplaintContext';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { complaintCategories, Category, SubCategory } from '@/constants/complaintCategories';
import { safetyCategories } from '@/constants/safetyCategories';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { useAuth } from '@/hooks/auth-store';

// Tap-to-open option list. Replaces the native Picker, which on iOS renders a
// tall scroll wheel that gets clipped inside a fixed-height box.
type SelectOption = { value: string; label: string };

function SelectField({
  value,
  options,
  placeholder,
  onChange,
  textColor,
  borderColor,
  cardColor,
  testID,
}: {
  value: string;
  options: SelectOption[];
  placeholder: string;
  onChange: (value: string) => void;
  textColor: string;
  borderColor: string;
  cardColor: string;
  testID?: string;
}) {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find((o) => o.value === value)?.label;

  return (
    <View style={[styles.selectBox, { borderColor, backgroundColor: cardColor }]}>
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        style={styles.selectHeader}
        testID={testID}
        accessibilityRole="button"
      >
        <Text style={[styles.selectText, { color: textColor }, !selectedLabel && styles.selectPlaceholder]}>
          {selectedLabel ?? placeholder}
        </Text>
        <ChevronRight
          size={18}
          color={textColor}
          style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}
        />
      </Pressable>

      {open && (
        <View style={[styles.selectList, { borderTopColor: borderColor }]}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <Pressable
                key={option.value || 'none'}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={[
                  styles.selectOption,
                  { borderBottomColor: borderColor },
                  selected && { backgroundColor: cardColor },
                ]}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.selectOptionText,
                    { color: textColor, fontWeight: selected ? '700' : '400' },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default function ComplaintTypeScreen() {
  const { isAuthenticated,user } = useAuth();
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const { formData, updateCategory, updateSafetyCategories } = useComplaint();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategory | null>(null);
  const [selectedSafetyCategories, setSelectedSafetyCategories] = useState<{id: string; name: string}[]>([]);

  useEffect(() => {
        if (!isAuthenticated) {
          router.replace('/');
        } else {
          console.log('User is authenticated:', user?.id);
        }
      }, [isAuthenticated, router, user?.id]);

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const getIconComponent = (iconName: string, size: number, color: string): React.ReactElement => {
    const iconMap: Record<string, React.ReactElement> = {
      '₹': <IndianRupee size={size} color={color} />,
      'users': <Users size={size} color={color} />,
      'shield-alert': <ShieldAlert size={size} color={color} />,
      'lock': <Lock size={size} color={color} />,
      'alert-triangle': <AlertTriangle size={size} color={color} />,
      'more-horizontal': <MoreHorizontal size={size} color={color} />,
      'arrow-down-to-line': <ArrowDownToLine size={size} color={color} />,
      'triangle-alert': <TriangleAlert size={size} color={color} />,
      'zap': <Zap size={size} color={color} />,
      'lock-keyhole': <LockKeyhole size={size} color={color} />,
      'shield-check': <ShieldCheck size={size} color={color} />,
      'building-2': <Building2 size={size} color={color} />,
      'wind': <Wind size={size} color={color} />,
      'flame': <Flame size={size} color={color} />,
      'truck': <Truck size={size} color={color} />,
      'stairs': <Sparkles size={size} color={color} />,
      'webhook': <Webhook size={size} color={color} />,
      'door-closed': <DoorClosed size={size} color={color} />,
      'package': <Package size={size} color={color} />,
      'flame-kindling': <FlameKindling size={size} color={color} />,
      'droplet': <Droplet size={size} color={color} />,
      'ear': <Ear size={size} color={color} />,
      'shovel': <Shovel size={size} color={color} />,
      'sparkles': <Sparkles size={size} color={color} />,
      'settings': <Settings size={size} color={color} />,
      'laptop': <Laptop size={size} color={color} />,
    };
    return iconMap[iconName] || <AlertTriangle size={size} color={color} />;
  };

  const getCategoryName = (category: Category) => {
    switch (language) {
      case 'hi':
        return category.nameHi;
      case 'te':
        return category.nameTe;
      default:
        return category.name;
    }
  };

  const getCategoryDescription = (category: Category) => {
    switch (language) {
      case 'hi':
        return category.descriptionHi;
      case 'te':
        return category.descriptionTe;
      default:
        return category.description;
    }
  };

  const getSubCategoryDescription = (subCategory: SubCategory) => {
    switch (language) {
      case 'hi':
        return subCategory.descriptionHi;
      case 'te':
        return subCategory.descriptionTe;
      default:
        return subCategory.description;
    }
  };

  const getSubCategoryName = (subCategory: SubCategory) => {
    switch (language) {
      case 'hi':
        return subCategory.nameHi;
      case 'te':
        return subCategory.nameTe;
      default:
        return subCategory.name;
    }
  };

  const handleSafetyCategoryToggle = (categoryId: string, categoryName: string) => {
    setSelectedSafetyCategories(prev => {
      const exists = prev.find(c => c.id === categoryId);
      if (exists) {
        return prev.filter(c => c.id !== categoryId);
      } else {
        return [...prev, {id: categoryId, name: categoryName}];
      }
    });
  };

  const handleContinue = () => {
    if (formData.reportType === 'complaint') {
      if (!selectedCategory || !selectedSubCategory) return;
      console.log('Selected:', selectedCategory.id, selectedSubCategory.id);
      updateCategory(
        selectedCategory.id,
        getCategoryName(selectedCategory),
        selectedSubCategory.id,
        getSubCategoryName(selectedSubCategory)
      );
    } else {
      if (selectedSafetyCategories.length === 0) return;
      console.log('Selected safety categories:', selectedSafetyCategories);
      updateSafetyCategories(selectedSafetyCategories);
    }
    router.push('/details' as any);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Breadcrumbs steps={breadcrumbSteps} currentStep={0} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.foreground }]}>
          {formData.reportType === 'complaint' ? t.report.selectCategory : 'Select Safety Categories'}
        </Text>

        {formData.reportType === 'safety' && (
          <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
            You can select multiple categories
          </Text>
        )}

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.colors.foreground }]}>
            Category
          </Text>
          <SelectField
            testID="category-select"
            value={selectedCategory?.id || ''}
            placeholder="Select Category"
            options={complaintCategories.map((category) => ({
              value: category.id,
              label: getCategoryName(category),
            }))}
            onChange={(itemValue) => {
              const category = complaintCategories.find(c => c.id === itemValue);
              setSelectedCategory(category || null);
              setSelectedSubCategory(null);
            }}
            textColor={theme.colors.foreground}
            borderColor={theme.colors.border}
            cardColor={theme.colors.card}
          />
        </View>
        {selectedCategory && (
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              Subcategory
            </Text>
            <SelectField
              testID="subcategory-select"
              value={selectedSubCategory?.id || ''}
              placeholder="Select Subcategory"
              options={selectedCategory.subCategories.map((subCategory) => ({
                value: subCategory.id,
                label: getSubCategoryName(subCategory),
              }))}
              onChange={(itemValue) => {
                const sub = selectedCategory.subCategories.find(s => s.id === itemValue);
                setSelectedSubCategory(sub || null);
              }}
              textColor={theme.colors.foreground}
              borderColor={theme.colors.border}
              cardColor={theme.colors.card}
            />
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.border,
            paddingBottom: insets.bottom + spacing.md,
          },
        ]}
      >
        <Button
          variant="solid"
          size="lg"
          fullWidth
          onPress={handleContinue}
          disabled={formData.reportType === 'complaint' ? (!selectedCategory || !selectedSubCategory) : selectedSafetyCategories.length === 0}
          testID="continue-button"
        >
          <Text style={styles.buttonText}>{t.actions.continue}</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    marginBottom: spacing.lg,
  },
  subtitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.md,
  },
  categories: {
    gap: spacing.md,
  },
  nputGroup: {
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,   // space between fields
    width: '100%',      // full width
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },

  selectBox: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  selectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 50,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selectText: {
    flex: 1,
    fontSize: fontSize.base,
    marginRight: spacing.sm,
  },
  selectPlaceholder: {
    fontWeight: '500',
  },
  selectList: {
    maxHeight: 280,
    borderTopWidth: 1,
  },
  selectOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  selectOptionText: {
    fontSize: fontSize.base,
  },

  pickerWrapper: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden', // important for rounded corners
  },

  picker: {
    height: 50,
    width: '100%',
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    gap: spacing.md,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryTextContainer: {
    flex: 1,
    gap: spacing.xs,
  },
  categoryName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  categoryDescription: {
    fontSize: fontSize.sm,
  },
  subCategoriesSection: {
    marginTop: spacing.xl,
  },
  subCategories: {
    gap: spacing.sm,
  },
  subCategoryCard: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  subCategoryName: {
    fontSize: fontSize.base,
  },
  subCategoryDescription: {
    fontSize: fontSize.sm,
    color: '#6b7280',
    marginTop: spacing.xs,
  },
  footer: {
    position: 'absolute' as const,
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
});

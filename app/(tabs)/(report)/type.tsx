import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IndianRupee, Users, ShieldAlert, Lock, AlertTriangle, MoreHorizontal, ChevronRight } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint } from '@/contexts/ComplaintContext';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { complaintCategories, Category, SubCategory } from '@/constants/complaintCategories';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';

export default function ComplaintTypeScreen() {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const { updateCategory } = useComplaint();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategory | null>(null);

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const getIconComponent = (iconName: string, size: number, color: string) => {
    switch (iconName) {
      case '₹':
        return <IndianRupee size={size} color={color} />;
      case 'users':
        return <Users size={size} color={color} />;
      case 'shield-alert':
        return <ShieldAlert size={size} color={color} />;
      case 'lock':
        return <Lock size={size} color={color} />;
      case 'alert-triangle':
        return <AlertTriangle size={size} color={color} />;
      case 'more-horizontal':
        return <MoreHorizontal size={size} color={color} />;
      default:
        return <AlertTriangle size={size} color={color} />;
    }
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

  const handleContinue = () => {
    if (!selectedCategory || !selectedSubCategory) return;
    console.log('Selected:', selectedCategory.id, selectedSubCategory.id);
    updateCategory(
      selectedCategory.id,
      getCategoryName(selectedCategory),
      selectedSubCategory.id,
      getSubCategoryName(selectedSubCategory)
    );
    router.push('/details');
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
          {t.report.selectCategory}
        </Text>

        <View style={styles.categories}>
          {complaintCategories.map((category) => (
            <Pressable
              key={category.id}
              style={({ pressed }) => [
                styles.categoryCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: selectedCategory?.id === category.id ? category.color : theme.colors.border,
                  borderWidth: selectedCategory?.id === category.id ? 2 : 1,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              onPress={() => {
                setSelectedCategory(category);
                setSelectedSubCategory(null);
              }}
              testID={`category-${category.id}`}
            >
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: category.color + '20' },
                ]}
              >
                {getIconComponent(category.icon, 24, category.color)}
              </View>
              <Text
                style={[
                  styles.categoryName,
                  { color: theme.colors.cardForeground },
                ]}
              >
                {getCategoryName(category)}
              </Text>
              <ChevronRight size={20} color={theme.colors.mutedForeground} />
            </Pressable>
          ))}
        </View>

        {selectedCategory && (
          <View style={styles.subCategoriesSection}>
            <Text style={[styles.subtitle, { color: theme.colors.foreground }]}>
              {t.report.selectSubCategory}
            </Text>
            <View style={styles.subCategories}>
              {selectedCategory.subCategories.map((subCategory) => (
                <Pressable
                  key={subCategory.id}
                  style={({ pressed }) => [
                    styles.subCategoryCard,
                    {
                      backgroundColor: selectedSubCategory?.id === subCategory.id
                        ? selectedCategory.color + '20'
                        : theme.colors.card,
                      borderColor: selectedSubCategory?.id === subCategory.id
                        ? selectedCategory.color
                        : theme.colors.border,
                      borderWidth: selectedSubCategory?.id === subCategory.id ? 2 : 1,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => setSelectedSubCategory(subCategory)}
                  testID={`subcategory-${subCategory.id}`}
                >
                  <Text
                    style={[
                      styles.subCategoryName,
                      {
                        color: selectedSubCategory?.id === subCategory.id
                          ? selectedCategory.color
                          : theme.colors.cardForeground,
                        fontWeight: selectedSubCategory?.id === subCategory.id
                          ? fontWeight.semibold
                          : fontWeight.normal,
                      } as any,
                    ]}
                  >
                    {getSubCategoryName(subCategory)}
                  </Text>
                </Pressable>
              ))}
            </View>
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
          disabled={!selectedCategory || !selectedSubCategory}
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
  categoryName: {
    flex: 1,
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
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

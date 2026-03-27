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

        <View style={styles.categories}>
          {formData.reportType === 'complaint' ? complaintCategories.map((category) => (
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
              <View style={[
                  styles.categoryIcon,
                  { backgroundColor: category.color + '20' },
                ]}
              >
                {getIconComponent(category.icon, 24, category.color)}
              </View>
              <View style={styles.categoryTextContainer}>
                <Text
                  style={[
                    styles.categoryName,
                    { color: theme.colors.cardForeground },
                  ]}
                >
                  {getCategoryName(category)}
                </Text>
                <Text
                  style={[
                    styles.categoryDescription,
                    { color: theme.colors.mutedForeground },
                  ]}
                  numberOfLines={1}
                >
                  {getCategoryDescription(category)}
                </Text>
              </View>
              <ChevronRight size={20} color={theme.colors.mutedForeground} />
            </Pressable>
          )) : safetyCategories.map((category) => (
            <Pressable
              key={category.id}
              style={({ pressed }) => [
                styles.categoryCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: selectedSafetyCategories.find(c => c.id === category.id) ? category.color : theme.colors.border,
                  borderWidth: selectedSafetyCategories.find(c => c.id === category.id) ? 2 : 1,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              onPress={() => handleSafetyCategoryToggle(category.id, category.name)}
              testID={`safety-category-${category.id}`}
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
                {category.name}
              </Text>
              {selectedSafetyCategories.find(c => c.id === category.id) ? (
                <CheckSquare size={20} color={category.color} />
              ) : (
                <Square size={20} color={theme.colors.mutedForeground} />
              )}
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
                  <Text
                    style={[
                      styles.subCategoryDescription,
                    ]}
                  >
                    {getSubCategoryDescription(subCategory)}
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

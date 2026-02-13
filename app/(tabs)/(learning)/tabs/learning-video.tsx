import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { Video, ExternalLink, CheckCircle, Play } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

interface LearningVideoTabProps {
  trainingType: 'posh' | 'safety' | 'code-of-conduct' | 'gifts-hospitality' | 'whistle-blower';
}

export default function LearningVideoTab({ trainingType }: LearningVideoTabProps) {
  const { theme } = useTheme();
  const [watchedVideos, setWatchedVideos] = useState<Set<string>>(new Set());

  const backendType = (trainingType === 'code-of-conduct' || trainingType === 'gifts-hospitality' || trainingType === 'whistle-blower') ? 'posh' as const : trainingType;
  const learningQuery = trpc.learning.getLearningContent.useQuery({ trainingType: backendType }, { enabled: trainingType === 'posh' || trainingType === 'safety' });

  const defaultVideoUrl = 'https://www.youtube.com/watch?v=rUKPU3XRYbU';
  const videoUrl = learningQuery.data?.videoUrl || defaultVideoUrl;

  const handleOpenVideo = async () => {
  try {
    let url = videoUrl;

    // convert YouTube watch links to short links for iOS/Android support
    if (url.includes("watch?v=")) {
      const id = url.split("watch?v=")[1];
      url = `https://youtu.be/${id}`;
    }

    await Linking.openURL(url);

    setWatchedVideos((prev) => new Set([...prev, videoUrl]));
  } catch (error) {
    console.error("Error opening video:", error);
  }
};


  const modules = [
    {
      id: '1',
      title: 'Introduction to Business Ethics',
      duration: '12:45',
      description: 'Understanding the fundamentals of ethical business practices and why they matter in modern organizations.',
    },
    {
      id: '2',
      title: 'Workplace Integrity',
      duration: '15:30',
      description: 'Learn about maintaining integrity in daily work activities and decision-making processes.',
    },
    {
      id: '3',
      title: 'Recognizing and Reporting Misconduct',
      duration: '10:20',
      description: 'How to identify unethical behavior and the proper channels for reporting concerns.',
    },
    {
      id: '4',
      title: 'Data Privacy and Confidentiality',
      duration: '14:15',
      description: 'Best practices for handling sensitive information and maintaining data security.',
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.headerContent}>
          <Video size={28} color={theme.colors.primary} />
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: theme.colors.foreground }]}>
              {trainingType === 'posh' ? 'Ethics Training Video' : 'Safety Training Video'}
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
              Watch the complete training to proceed to the quiz
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.featuredVideo, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={[styles.videoPlaceholder, { backgroundColor: theme.colors.muted }]}>
          <Play size={48} color={theme.colors.primary} />
        </View>
        
        <View style={styles.videoInfo}>
          <Text style={[styles.videoTitle, { color: theme.colors.foreground }]}>
            Complete Ethics Training Course
          </Text>
          <Text style={[styles.videoDuration, { color: theme.colors.mutedForeground }]}>
            Duration: ~15 minutes
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.watchButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleOpenVideo}
        >
          <ExternalLink size={18} color="#FFFFFF" />
          <Text style={styles.watchButtonText}>Watch on YouTube</Text>
        </TouchableOpacity>

        {watchedVideos.has(videoUrl) && (
          <View style={[styles.completedBadge, { backgroundColor: theme.colors.success + '20' }]}>
            <CheckCircle size={16} color={theme.colors.success} />
            <Text style={[styles.completedText, { color: theme.colors.success }]}>
              Watched
            </Text>
          </View>
        )}
      </View>

      <View style={styles.modulesSection}>
        <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
          Course Modules
        </Text>
        
        {modules.map((module, index) => (
          <View
            key={module.id}
            style={[styles.moduleCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
          >
            <View style={styles.moduleHeader}>
              <View style={[styles.moduleNumber, { backgroundColor: theme.colors.primary + '20' }]}>
                <Text style={[styles.moduleNumberText, { color: theme.colors.primary }]}>
                  {index + 1}
                </Text>
              </View>
              <View style={styles.moduleInfo}>
                <Text style={[styles.moduleTitle, { color: theme.colors.foreground }]}>
                  {module.title}
                </Text>
                <Text style={[styles.moduleDuration, { color: theme.colors.mutedForeground }]}>
                  {module.duration}
                </Text>
              </View>
            </View>
            <Text style={[styles.moduleDescription, { color: theme.colors.mutedForeground }]}>
              {module.description}
            </Text>
          </View>
        ))}
      </View>
      <View style={[styles.notice, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.noticeText, { color: theme.colors.mutedForeground }]}>
          Please Login to access quiz and certification.
        </Text>
      </View>
      <View style={[styles.notice, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.noticeText, { color: theme.colors.mutedForeground }]}>
          💡 After watching the training video, proceed to the Quiz tab to test your understanding and earn your certification.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
  },
  subtitle: {
    fontSize: fontSize.sm,
  },
  featuredVideo: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  videoPlaceholder: {
    height: 200,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  videoInfo: {
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  videoTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
  },
  videoDuration: {
    fontSize: fontSize.sm,
  },
  watchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  watchButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: 8,
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  completedText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  modulesSection: {
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.xs,
  },
  moduleCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  moduleNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moduleNumberText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
  moduleInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  moduleTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  moduleDuration: {
    fontSize: fontSize.xs,
  },
  moduleDescription: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    paddingLeft: 52,
  },
  notice: {
    borderRadius: 8,
    padding: spacing.md,
  },
  noticeText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    textAlign: 'center',
  },
});

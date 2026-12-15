import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Clock } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';
import { useLanguage } from '@/contexts/LanguageContext';
import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';

interface PolicyTabProps {
  trainingType: string;
}

function renderInline(text: string, color: string, keyPrefix: string) {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g)
    .filter(Boolean)
    .map((part, i) => {
      const key = `${keyPrefix}-${i}`;
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return <Text key={key} style={{ fontWeight: '700', color }}>{part.slice(2, -2)}</Text>;
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return <Text key={key} style={{ fontStyle: 'italic', color }}>{part.slice(1, -1)}</Text>;
      }
      return <Text key={key} style={{ color }}>{part}</Text>;
    });
}

function MarkdownContent({ content, color, mutedColor, borderColor }: { content: string; color: string; mutedColor: string; borderColor: string }) {
  const blocks = content.replace(/\r\n/g, '\n').split('\n').flatMap((raw, index): React.ReactNode[] => {
    const line = raw.trim();
    const key = `md-${index}`;
    if (!line) return [];
    if (/^-{3,}$/.test(line)) return [<View key={key} style={[styles.mdRule, { backgroundColor: borderColor }]} />];

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const headingStyle = heading[1].length === 1 ? styles.mdH1 : heading[1].length === 2 ? styles.mdH2 : styles.mdH3;
      return [<Text key={key} style={[headingStyle, { color }]}>{renderInline(heading[2], color, key)}</Text>];
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      return [
        <View key={key} style={styles.mdBulletRow}>
          <Text style={[styles.mdBullet, { color: mutedColor }]}>•</Text>
          <Text style={[styles.mdText, { color, flex: 1 }]}>{renderInline(bullet[1], color, key)}</Text>
        </View>,
      ];
    }

    return [<Text key={key} style={[styles.mdText, { color }]}>{renderInline(line, color, key)}</Text>];
  });

  return <View style={styles.mdWrap}>{blocks}</View>;
}

export default function PolicyTab({ trainingType }: PolicyTabProps) {
  const { theme } = useTheme();
  const { isAuthenticated, user: authUser } = useAuth();
  const { language } = useLanguage();

  const policyQuery = trpc.learning.getPolicy.useQuery({ trainingType, language });
  useEffect(() => {
    if (Platform.OS !== 'web') {
      ScreenCapture.preventScreenCaptureAsync();

      const sub = ScreenCapture.addScreenshotListener(() => {
        alert('Screenshot not allowed');
      });

      return () => {
        ScreenCapture.allowScreenCaptureAsync();
        sub.remove();
      };
    }
  }, []);
  const [isHidden, setIsHidden] = useState(false);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable Ctrl+C, Ctrl+U, Ctrl+S, Ctrl+P, Ctrl+Shift+I
      if (
        e.ctrlKey &&
        ['c', 'u', 's', 'p'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }

      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault(); // DevTools
      }

      if (e.key === 'F12') {
        e.preventDefault();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const preventSelection = (e: Event) => e.preventDefault();

    document.addEventListener('selectstart', preventSelection);
    document.addEventListener('mousedown', preventSelection);

    return () => {
      document.removeEventListener('selectstart', preventSelection);
      document.removeEventListener('mousedown', preventSelection);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log(e.key);
      if (e.key === 'PrintScreen') {
        alert('Screenshots are not allowed');

        // Optional: blur content temporarily
        document.body.style.filter = 'blur(10px)';
        setTimeout(() => {
          document.body.style.filter = 'none';
        }, 2000);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleVisibility = () => {
      document.body.style.filter = document.hidden
        ? 'blur(12px)'
        : 'none';
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }
}, []);
useEffect(() => {
  if (Platform.OS === 'web') {
    const handleVisibility = () => {
      if (document.hidden) {
        document.body.style.filter = 'blur(12px)';
      } else {
        document.body.style.filter = 'none';
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }
}, []);
  useEffect(() => {
  if (Platform.OS === 'web') {
    const handleVisibility = () => {
      setIsHidden(document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }
}, []);

  const getPolicyTitle = useCallback(() => {
    return policyQuery.data?.title || 'Policy';
  }, [policyQuery.data?.title]);

  const getPolicyContent = useCallback(() => {
    return policyQuery.data?.content || '';
  }, [policyQuery.data?.content]);

  const markdownToHtml = useCallback((md: string): string => {
    let html = md
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/^---$/gm, '<hr/>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br/>');
    html = html.replace(/(<li>.*<\/li>)/gs, (match) => `<ul>${match}</ul>`);
    html = html.replace(/<\/ul>\s*<ul>/g, '');
    return `<p>${html}</p>`;
  }, []);

  const buildPdfHtml = useCallback(() => {
    const title = getPolicyTitle();
    const content = getPolicyContent();
    const bodyHtml = markdownToHtml(content);
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.6; font-size: 14px; }
          h1 { font-size: 22px; color: #1a3a6b; border-bottom: 2px solid #1a3a6b; padding-bottom: 8px; margin-top: 24px; }
          h2 { font-size: 18px; color: #2a4a7b; margin-top: 20px; }
          h3 { font-size: 15px; color: #3a5a8b; margin-top: 16px; }
          ul { padding-left: 20px; }
          li { margin-bottom: 4px; }
          hr { border: none; border-top: 1px solid #ccc; margin: 20px 0; }
          strong { color: #1a1a1a; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { border-bottom: none; }
          .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #888; border-top: 1px solid #ddd; padding-top: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${title}</h1>
          <p style="color: #666; font-size: 12px;">Aparna Constructions & Estates Private Limited</p>
        </div>
        ${bodyHtml}
        <div class="footer">
          <p>Generated from Aparna EthicsShield App &bull; ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </body>
      </html>
    `;
  }, [getPolicyTitle, getPolicyContent, markdownToHtml]);

  return (
    <><View style={{
  position: 'absolute',
  top: '15%',
  left: '5%',
  opacity: 0.1,
  transform: [{ rotate: '-25deg' }],
  zIndex: 999
}}>
  <Text style={{ fontSize: 28 }}>
    {authUser?.email}
  </Text>
  <Text>
    {new Date().toLocaleString()}
  </Text>
</View>
<View style={{
  position: 'absolute',
  bottom: '50%',
  right: '40%',
  opacity: 0.1,
  transform: [{ rotate: '-25deg' }],
  zIndex: 999
}}>
  <Text style={{ fontSize: 28 }}>
    {authUser?.email}
  </Text>
  <Text>
    {new Date().toLocaleString()}
  </Text>
</View>
<View style={{
  position: 'absolute',
  bottom: '15%',
  right: '5%',
  opacity: 0.1,
  transform: [{ rotate: '-25deg' }],
  zIndex: 999
}}>
  <Text style={{ fontSize: 28 }}>
    {authUser?.email}
  </Text>
  <Text>
    {new Date().toLocaleString()}
  </Text>
</View>
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background },{ opacity: isHidden ? 0.2 : 1 }]}
      contentContainerStyle={styles.content}
    >
      {isAuthenticated ? null : (
        <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
          <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
            Please Login to access quiz and certification.
          </Text>
        </View>
      )}
      
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.headerTop}>
          <View style={styles.titleRow}>
            <FileText size={24} color={theme.colors.primary} />
            <Text style={[styles.title, { color: theme.colors.foreground }]}>
              {policyQuery.data?.title || 'Policy'}
            </Text>
          </View>
          <View style={styles.downloadButtonPlaceholder} />
        </View>

        <View style={styles.versionInfo}>
          <Clock size={14} color={theme.colors.mutedForeground} />
          <Text style={[styles.versionText, { color: theme.colors.mutedForeground }]}>
            {policyQuery.data?.found
              ? `Version ${policyQuery.data.version} • Effective: ${new Date(policyQuery.data.effectiveDate).toLocaleDateString()}`
              : ''}
          </Text>
        </View>
      </View>

      <View style={[styles.policyContent, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]} >
        {policyQuery.isLoading && <ActivityIndicator color={theme.colors.primary} />}
        {policyQuery.data && policyQuery.data.language !== language && (
          <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
            This policy is not available in the selected language yet. Showing English content.
          </Text>
        )}
        {policyQuery.isError && (
          <View>
            <Text style={[styles.footerText, { color: theme.colors.destructive }]}>
              Unable to load this policy from the backend.
            </Text>
            <TouchableOpacity onPress={() => { void policyQuery.refetch(); }}>
              <Text style={[styles.footerText, { color: theme.colors.primary }]}>Tap to retry</Text>
            </TouchableOpacity>
          </View>
        )}
        {policyQuery.data && !policyQuery.data.found && (
          <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
            No policy is currently available for this training type.
          </Text>
        )}
        {policyQuery.data?.found && (
          <MarkdownContent
            content={policyQuery.data.content}
            color={theme.colors.foreground}
            mutedColor={theme.colors.mutedForeground}
            borderColor={theme.colors.border}
          />
        )}
      </View>
      {isAuthenticated ? null : (
      <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
          Please Login to access quiz and certification.
        </Text>
      </View>
      )}
      <View style={[styles.footer, { backgroundColor: theme.colors.muted }]}>
        <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
          By continuing to use EthicsShield, you acknowledge that you have read and understand this policy.
        </Text>
      </View>
    </ScrollView>
    </>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  downloadButtonPlaceholder: {
    width: 0,
    height: 0,
  },
  versionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  versionText: {
    fontSize: fontSize.xs,
  },
  policyContent: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  mdWrap: {
    gap: spacing.sm,
  },
  mdH1: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    marginTop: spacing.sm,
  },
  mdH2: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
    marginTop: spacing.md,
  },
  mdH3: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    marginTop: spacing.sm,
  },
  mdText: {
    fontSize: fontSize.base,
    lineHeight: 24,
    textAlign: 'left',
  },
  mdBulletRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingLeft: spacing.sm,
  },
  mdBullet: {
    fontSize: fontSize.base,
    lineHeight: 24,
  },
  mdRule: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.md,
  },
  footer: {
    borderRadius: 8,
    padding: spacing.md,
  },
  footerText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
});

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Shield, Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react-native';
import {
  getConfidentialityBadgeColor,
  formatRoleName,
  getRoleBadgeColor,
} from '@/lib/confidentiality';
import type { PoshRole, AccessLevel } from '@/lib/confidentiality';

interface ConfidentialityAccessBannerProps {
  role: PoshRole | null;
  accessLevel: AccessLevel;
  requiresDeclaration: boolean;
  hasActiveDeclaration: boolean;
  onViewDeclaration?: () => void;
  onViewAccessLogs?: () => void;
}

export default function ConfidentialityAccessBanner({
  role,
  accessLevel,
  requiresDeclaration,
  hasActiveDeclaration,
  onViewDeclaration,
  onViewAccessLogs,
}: ConfidentialityAccessBannerProps) {
  const badgeColor = getConfidentialityBadgeColor(accessLevel);
  const roleColor = role ? getRoleBadgeColor(role) : { bg: '#f3f4f6', text: '#6b7280' };

  if (accessLevel === 'none') {
    return (
      <View style={styles.deniedBanner}>
        <Lock size={20} color="#dc2626" />
        <View style={styles.deniedContent}>
          <Text style={styles.deniedTitle}>Access Denied</Text>
          <Text style={styles.deniedText}>
            You do not have authorization to view this case under Section 16 of the POSH Act.
          </Text>
        </View>
      </View>
    );
  }

  if (requiresDeclaration && !hasActiveDeclaration) {
    return (
      <View style={styles.declarationBanner}>
        <Shield size={20} color="#dc2626" />
        <View style={styles.declarationContent}>
          <Text style={styles.declarationTitle}>Declaration Required</Text>
          <Text style={styles.declarationText}>
            You must sign a confidentiality declaration under Section 16 before accessing this case.
          </Text>
          {onViewDeclaration && (
            <TouchableOpacity style={styles.signButton} onPress={onViewDeclaration}>
              <Text style={styles.signButtonText}>Sign Declaration</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.banner}>
      <View style={styles.bannerTop}>
        <View style={styles.bannerLeft}>
          <Shield size={16} color="#1e3a8a" />
          <Text style={styles.bannerTitle}>Section 16 Protected</Text>
        </View>
        <View style={[styles.accessBadge, { backgroundColor: badgeColor.bg }]}>
          {accessLevel === 'full' ? (
            <Eye size={12} color={badgeColor.text} />
          ) : (
            <EyeOff size={12} color={badgeColor.text} />
          )}
          <Text style={[styles.accessBadgeText, { color: badgeColor.text }]}>
            {badgeColor.label}
          </Text>
        </View>
      </View>

      <View style={styles.bannerBottom}>
        {role && (
          <View style={[styles.roleBadge, { backgroundColor: roleColor.bg }]}>
            <Text style={[styles.roleBadgeText, { color: roleColor.text }]}>
              {formatRoleName(role)}
            </Text>
          </View>
        )}

        {accessLevel === 'masked' && (
          <View style={styles.maskedNote}>
            <EyeOff size={10} color="#b45309" />
            <Text style={styles.maskedNoteText}>Some identities are masked</Text>
          </View>
        )}

        {accessLevel === 'restricted' && (
          <View style={styles.restrictedNote}>
            <AlertTriangle size={10} color="#dc2626" />
            <Text style={styles.restrictedNoteText}>Limited data visible</Text>
          </View>
        )}
      </View>

      <View style={styles.bannerActions}>
        {onViewDeclaration && (
          <TouchableOpacity style={styles.bannerAction} onPress={onViewDeclaration}>
            <Shield size={12} color="#1e3a8a" />
            <Text style={styles.bannerActionText}>Declaration</Text>
          </TouchableOpacity>
        )}
        {onViewAccessLogs && (
          <TouchableOpacity style={styles.bannerAction} onPress={onViewAccessLogs}>
            <Eye size={12} color="#1e3a8a" />
            <Text style={styles.bannerActionText}>Access Log</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 4,
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    padding: 10,
  },
  bannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#1e3a8a',
  },
  accessBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  accessBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  bannerBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  maskedNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  maskedNoteText: {
    fontSize: 11,
    color: '#b45309',
  },
  restrictedNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  restrictedNoteText: {
    fontSize: 11,
    color: '#dc2626',
  },
  bannerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#bfdbfe',
  },
  bannerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bannerActionText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  deniedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginHorizontal: 12,
    marginTop: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 14,
  },
  deniedContent: {
    flex: 1,
  },
  deniedTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#dc2626',
    marginBottom: 4,
  },
  deniedText: {
    fontSize: 13,
    color: '#991b1b',
    lineHeight: 19,
  },
  declarationBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginHorizontal: 12,
    marginTop: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 14,
  },
  declarationContent: {
    flex: 1,
  },
  declarationTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#dc2626',
    marginBottom: 4,
  },
  declarationText: {
    fontSize: 13,
    color: '#991b1b',
    lineHeight: 19,
    marginBottom: 10,
  },
  signButton: {
    backgroundColor: '#dc2626',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  signButtonText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
});

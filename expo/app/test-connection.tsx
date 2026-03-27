import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trpc } from '@/lib/trpc';
import { CheckCircle, XCircle, AlertCircle, RefreshCw, Server, Wifi } from 'lucide-react-native';

type TestStatus = 'idle' | 'running' | 'success' | 'error';

interface TestResult {
  name: string;
  status: TestStatus;
  message?: string;
  details?: any;
  duration?: number;
}

export default function TestConnectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const hiMutation = trpc.example.hi.useMutation();
  const newComplaintsQuery = trpc.admin.dashboard.newComplaints.useQuery(undefined, { enabled: false });

  const updateTest = (name: string, status: TestStatus, message?: string, details?: any, duration?: number) => {
    setTests((prev) => {
      const existing = prev.find((t) => t.name === name);
      if (existing) {
        return prev.map((t) => 
          t.name === name ? { ...t, status, message, details, duration } : t
        );
      }
      return [...prev, { name, status, message, details, duration }];
    });
  };

  const getBackendUrl = () => {
    if (process.env.EXPO_PUBLIC_RORK_API_BASE_URL) {
      return process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
    }
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    const projectId = 'ay1uzrz7f89kt6s6wluod';
    return `https://${projectId}.rork.app`;
  };

  const runTests = async () => {
    setIsRunning(true);
    setTests([]);

    const testConfig = [
      {
        name: 'Environment Variables',
        test: async () => {
          const envBaseUrl = process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
          const computedUrl = getBackendUrl();
          
          return {
            message: envBaseUrl ? 'Using configured URL' : 'Using computed URL (normal for Rork platform)',
            details: { 
              envBaseUrl: envBaseUrl || '(not set - will use origin)',
              computedUrl,
              isWeb: typeof window !== 'undefined'
            }
          };
        }
      },
      {
        name: 'Network Connectivity',
        test: async () => {
          const testUrl = 'https://www.google.com/favicon.ico';
          
          try {
            const response = await fetch(testUrl, { method: 'HEAD', mode: 'no-cors' });
            return {
              message: 'Internet connection is working',
              details: { tested: testUrl }
            };
          } catch (error: any) {
            throw new Error(`No internet connection: ${error.message}`);
          }
        }
      },
      {
        name: 'Backend API Health',
        test: async () => {
          const baseUrl = getBackendUrl();
          
          console.log('[Test] Testing backend at:', baseUrl);
          console.log('[Test] Full URL:', baseUrl);
          console.log('[Test] Timestamp:', new Date().toISOString());
          
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000);
          
          try {
            const response = await fetch(baseUrl, {
              signal: controller.signal,
              headers: { 
                'Accept': 'application/json',
                'Cache-Control': 'no-cache',
              },
              method: 'GET',
            });
            clearTimeout(timeoutId);
            
            console.log('[Test] Response status:', response.status);
            console.log('[Test] Response headers:', response.headers);
            
            if (!response.ok) {
              const text = await response.text();
              console.error('[Test] Error response body:', text);
              throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('[Test] Response data:', data);
            
            return {
              message: 'Backend is responding',
              details: { ...data, _requestUrl: baseUrl, _status: response.status }
            };
          } catch (error: any) {
            clearTimeout(timeoutId);
            console.error('[Test] Fetch error:', error);
            console.error('[Test] Error name:', error.name);
            console.error('[Test] Error message:', error.message);
            
            if (error.name === 'AbortError') {
              throw new Error(`Timeout after 15s. Backend not responding at ${baseUrl}`);
            }
            throw new Error(`Failed to reach ${baseUrl}: ${error.message}`);
          }
        }
      },
      {
        name: 'tRPC Basic Query',
        test: async () => {
          const result = await hiMutation.mutateAsync({ name: 'Test' });
          
          return {
            message: 'tRPC query successful',
            details: result
          };
        }
      },
      {
        name: 'Database Connection',
        test: async () => {
          const result = await newComplaintsQuery.refetch();
          
          if (result.error) {
            return {
              message: 'Database queries Error',
              details: result.error
            }
          }
          
          return {
            message: 'Database queries working',
            details: result.data
          };
        }
      },
      {
        name: 'MySQL Configuration',
        test: async () => {
          const hasHost = !!process.env.MYSQL_HOST;
          const hasUser = !!process.env.MYSQL_USER;
          const hasDatabase = !!process.env.MYSQL_DATABASE;
          
          return {
            message: 'MySQL environment variables',
            details: {
              host: process.env.MYSQL_HOST || 'NOT SET',
              user: process.env.MYSQL_USER || 'NOT SET',
              database: process.env.MYSQL_DATABASE || 'NOT SET',
              hasHost,
              hasUser,
              hasDatabase
            }
          };
        }
      }
    ];

    for (const { name, test } of testConfig) {
      updateTest(name, 'running');
      const startTime = Date.now();
      
      try {
        const result = await test();
        const duration = Date.now() - startTime;
        updateTest(name, 'success', result.message, result.details, duration);
      } catch (error: any) {
        const duration = Date.now() - startTime;
        console.error(`[Test: ${name}] Error:`, error);
        updateTest(
          name, 
          'error', 
          error.message || 'Test failed', 
          { error: String(error) },
          duration
        );
      }
    }

    setIsRunning(false);
  };

  const getStatusIcon = (status: TestStatus) => {
    switch (status) {
      case 'running':
        return <ActivityIndicator size="small" color="#3b82f6" />;
      case 'success':
        return <CheckCircle size={24} color="#10b981" />;
      case 'error':
        return <XCircle size={24} color="#ef4444" />;
      default:
        return <AlertCircle size={24} color="#6b7280" />;
    }
  };

  const getStatusColor = (status: TestStatus) => {
    switch (status) {
      case 'success':
        return '#d1fae5';
      case 'error':
        return '#fee2e2';
      case 'running':
        return '#dbeafe';
      default:
        return '#f3f4f6';
    }
  };

  const allPassed = tests.length > 0 && tests.every((t) => t.status === 'success');
  const anyFailed = tests.some((t) => t.status === 'error');

  return (
    <SafeAreaView 
    style={{
        flex: 1,
        backgroundColor: '#fff',
        paddingTop: insets.top,
        paddingBottom: insets.bottom, // ⭐ Important for Android button navigation
      }}   edges={['top', 'bottom', 'left', 'right']} >
      <Stack.Screen
        options={{
          title: 'Connection Test',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
        }}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Wifi size={32} color="#1e3a8a" />
          </View>
          <Text style={styles.headerTitle}>Frontend-Backend Connection Test</Text>
          <Text style={styles.headerSubtitle}>
            Run diagnostics to check connectivity between frontend and backend
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.runButton, isRunning && styles.runButtonDisabled]}
          onPress={runTests}
          disabled={isRunning}
          activeOpacity={0.8}
        >
          <RefreshCw size={20} color="#ffffff" />
          <Text style={styles.runButtonText}>
            {isRunning ? 'Running Tests...' : 'Run All Tests'}
          </Text>
        </TouchableOpacity>

        {tests.length > 0 && (
          <>
            <View style={[
              styles.summaryCard,
              allPassed && styles.summarySuccess,
              anyFailed && styles.summaryError,
            ]}>
              {allPassed ? (
                <CheckCircle size={28} color="#10b981" />
              ) : anyFailed ? (
                <XCircle size={28} color="#ef4444" />
              ) : (
                <AlertCircle size={28} color="#f59e0b" />
              )}
              <View style={styles.summaryContent}>
                <Text style={styles.summaryTitle}>
                  {allPassed 
                    ? 'All Tests Passed ✓' 
                    : anyFailed 
                    ? 'Some Tests Failed' 
                    : 'Tests In Progress'}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {tests.filter((t) => t.status === 'success').length} / {tests.length} tests passed
                </Text>
              </View>
            </View>

            <View style={styles.testsContainer}>
              {tests.map((test, index) => {
                return (
                <View
                  key={index}
                  style={[
                    styles.testCard,
                    { borderLeftColor: getStatusColor(test.status), borderLeftWidth: 4 }
                  ]}
                >
                  <View style={styles.testHeader}>
                    <View style={styles.testHeaderLeft}>
                      {getStatusIcon(test.status)}
                      <Text style={styles.testName}>{test.name}</Text>
                    </View>
                    {test.duration && (
                      <Text style={styles.testDuration}>{test.duration}ms</Text>
                    )}
                  </View>

                  {test.message && (
                    <Text style={[
                      styles.testMessage,
                      test.status === 'error' && { color: '#ef4444' }
                    ]}>
                      {test.message}
                    </Text>
                  )}
                  

                  {test.details && (
                    <View style={styles.testDetails}>
                      <Text style={styles.testDetailsTitle}>Details:</Text>

                      <ScrollView horizontal>
                        <Text style={styles.testDetailsText}>
                          {typeof test.details === "string"
                            ? test.details
                            : JSON.stringify(test.details, null, 2)}
                        </Text>
                      </ScrollView>
                    </View>
                  )}

                </View>)
              })}
            </View>
          </>
        )}

        {tests.length === 0 && !isRunning && (
          <View style={styles.emptyState}>
            <Server size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>No tests run yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Click &ldquo;Run All Tests&rdquo; to check your connection
            </Text>
          </View>
        )}

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Common Issues:</Text>
          <View style={styles.infoList}>
            <Text style={styles.infoItem}>
              • Backend URL: {getBackendUrl()}
            </Text>
            <Text style={styles.infoItem}>
              • Project ID: ay1uzrz7f89kt6s6wluod
            </Text>
            <Text style={styles.infoItem}>
              • EXPO_PUBLIC_RORK_API_BASE_URL: {process.env.EXPO_PUBLIC_RORK_API_BASE_URL || '(not set)'}
            </Text>
            <Text style={styles.infoItem}>
              • On Rork platform, backend runs automatically on same domain
            </Text>
            <Text style={styles.infoItem}>
              • Check browser console for detailed error logs
            </Text>
            <Text style={styles.infoItem}>
              • If backend is not responding, contact support
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700' as any,
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  runButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#1e3a8a',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#1e3a8a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  runButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0.1,
  },
  runButtonText: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#ffffff',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summarySuccess: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  summaryError: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  summaryContent: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  summarySubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  testsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  testCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  testHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  testHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  testName: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#111827',
    flex: 1,
  },
  testDuration: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  testMessage: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  testDetails: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  testDetailsTitle: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#6b7280',
    marginBottom: 8,
  },
  testDetailsScroll: {
    maxHeight: 150,
  },
  testDetailsText: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#374151',
    lineHeight: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600' as any,
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  infoSection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 12,
  },
  infoList: {
    gap: 8,
  },
  infoItem: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 20,
  },
});

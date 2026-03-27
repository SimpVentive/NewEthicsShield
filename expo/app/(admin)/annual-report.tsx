import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, FileText, Download, Send } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';


export default function AnnualReportScreen() {
  const router = useRouter();
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [showReport, setShowReport] = useState<boolean>(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const { data: reportData, isLoading, refetch } = trpc.posh.generateAnnualReport.useQuery(
    { year: selectedYear },
    { enabled: showReport }
  );

  const exportPDFMutation = trpc.posh.exportAnnualReportPDF.useMutation();

  const handleGenerateReport = () => {
    setShowReport(true);
    refetch();
  };

  

  
  const handleDownloadPDF = async () => {
    try {
      const result = await exportPDFMutation.mutateAsync({ year: selectedYear });

      if (Platform.OS === 'web') {
        const linkSource = `data:application/pdf;base64,${result}`;
        const downloadLink = document.createElement('a');
        downloadLink.href = linkSource;
        downloadLink.download = `Annual_POSH_Report_${selectedYear}.pdf`;
        downloadLink.click();
        Alert.alert('Success', 'PDF downloaded successfully');
        return;
      }

      const fileName = `Annual_POSH_Report_${selectedYear}.pdf`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, result, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const isSharingAvailable = await Sharing.isAvailableAsync();
      if (!isSharingAvailable) {
        Alert.alert('Error', 'Sharing is not available on this device');
        return;
      }

      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Save POSH Report ${selectedYear}`,
        UTI: 'com.adobe.pdf',
      });

    } catch (error) {
      console.error('PDF generation error:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
    }
  };

  const handleSubmit = () => {
    Alert.alert(
      'Submit Report',
      'Are you sure you want to submit this annual report?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: () => {
            Alert.alert('Success', 'Annual report submitted successfully');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Annual POSH Report',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as const },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginLeft: 16 }}
            >
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.yearSelector}>
        <Text style={styles.yearLabel}>Select Year:</Text>
        <View style={styles.yearButtons}>
          {years.map((year) => (
            <TouchableOpacity
              key={year}
              style={[
                styles.yearButton,
                selectedYear === year && styles.yearButtonActive,
              ]}
              onPress={() => {
                setSelectedYear(year);
                setShowReport(false);
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.yearButtonText,
                  selectedYear === year && styles.yearButtonTextActive,
                ]}
              >
                {year}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!showReport ? (
        <View style={styles.generateContainer}>
          <FileText size={64} color="#9ca3af" />
          <Text style={styles.generateTitle}>Generate Annual Report</Text>
          <Text style={styles.generateSubtitle}>
            Generate Section 21(1) Annual Report as per Sexual Harassment of Women at Workplace Act, 2013
          </Text>
          <TouchableOpacity
            style={styles.generateButton}
            onPress={handleGenerateReport}
            activeOpacity={0.8}
          >
            <FileText size={20} color="#ffffff" />
            <Text style={styles.generateButtonText}>Generate Report for {selectedYear}</Text>
          </TouchableOpacity>
        </View>
      ) : isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>Generating report...</Text>
        </View>
      ) : reportData ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.reportCard}>
            <Text style={styles.reportSubject}>
              <Text style={styles.reportSubjectBold}>Subject:</Text> Submission of Annual Report as per the requirement of Section 21 (1) of Sexual Harassment of Woman at Workplace (Prevention, Prohibition and Redressal) Act, 2013 (herein after referred to as the Act)
            </Text>

            <Text style={styles.reportGreeting}>Respected Sir/Madam,</Text>

            <Text style={styles.reportText}>
              We hereby submit the Report of the Internal Complaints Committee of{' '}
              <Text style={styles.bold}>{reportData.organizationName}</Text>, having registered office at{' '}
              <Text style={styles.bold}>{reportData.registeredOffice}</Text>
            </Text>

            <Text style={styles.sectionTitle}>Disclosure prescribed under the Act</Text>

            <View style={styles.table}>
              <View style={styles.tableRow}>
                <Text style={styles.tableCell}>
                  No. of Complaints of sexual harassment received during the period January 1, {selectedYear} to December 31, {selectedYear}
                </Text>
                <Text style={styles.tableCellValue}>{reportData.disclosure.complaintsReceived}</Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={styles.tableCell}>No. of complaints disposed off</Text>
                <Text style={styles.tableCellValue}>{reportData.disclosure.complaintsDisposed}</Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={styles.tableCell}>No. of cases pending for more than 90 days</Text>
                <Text style={styles.tableCellValue}>{reportData.disclosure.casesPending90Days}</Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={styles.tableCell}>Nature of Action taken by the Employer</Text>
                <Text style={styles.tableCellValue}>{reportData.disclosure.natureOfAction}</Text>
              </View>
              <View style={styles.tableRow}>
                <Text style={styles.tableCell}>
                  No. of workshops or awareness programs against sexual harassment carried out
                </Text>
                <Text style={styles.tableCellValue}>{reportData.disclosure.workshopsCount}</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Details of Complaints Received</Text>

            {reportData.complaintsDetails.length > 0 ? (
              <View style={styles.table}>
                <View style={[styles.tableRow, styles.tableHeader]}>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>Date of Complaints</Text>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>Date of Final Report</Text>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>Action Recommended</Text>
                </View>
                {reportData.complaintsDetails.map((complaint: any, index: number) => (
                  <View key={index} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{complaint.dateOfComplaint}</Text>
                    <Text style={styles.tableCell}>{complaint.dateOfFinalReport || 'Pending'}</Text>
                    <Text style={styles.tableCell}>{complaint.actionRecommended || 'Pending'}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.notApplicable}>Not Applicable</Text>
            )}

            <Text style={styles.sectionTitle}>Details of Workshops</Text>

            {reportData.workshopsDetails.length > 0 ? (
              <View style={styles.table}>
                <View style={[styles.tableRow, styles.tableHeader]}>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>Sl. No</Text>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>Date</Text>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>Descriptions</Text>
                  <Text style={[styles.tableCell, styles.tableHeaderCell]}>No. of Employee covered</Text>
                </View>
                {reportData.workshopsDetails.map((workshop: any, index: number) => (
                  <View key={index} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{index + 1}</Text>
                    <Text style={styles.tableCell}>{workshop.date}</Text>
                    <Text style={styles.tableCell}>{workshop.description}</Text>
                    <Text style={styles.tableCell}>{workshop.employeesCovered}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.notApplicable}>No workshops conducted</Text>
            )}

            <Text style={styles.sectionTitle}>Details of Internal Complaints Committee</Text>

            <View style={styles.table}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                <Text style={[styles.tableCell, styles.tableHeaderCell]}>Name</Text>
                <Text style={[styles.tableCell, styles.tableHeaderCell]}>Designation</Text>
                <Text style={[styles.tableCell, styles.tableHeaderCell]}>Contact Details</Text>
                <Text style={[styles.tableCell, styles.tableHeaderCell]}>Internal / External</Text>
              </View>
              {reportData.committeeMembers.map((member: any, index: number) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{member.name}</Text>
                  <Text style={styles.tableCell}>{member.designation}</Text>
                  <Text style={styles.tableCell}>{member.contactDetails}</Text>
                  <Text style={[
                    styles.tableCell,
                    member.memberType === 'Presiding Officer' && styles.presidingOfficer,
                    member.memberType === 'External' && styles.external
                  ]}>
                    {member.memberType}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.reportText}>
              The report has been prepared in compliance of Section 21 (1) of Sexual Harassment of Woman at Workplace (Prevention, Prohibition and Redressal) Act, 2013.
            </Text>

            <Text style={styles.signature}>
              For <Text style={styles.bold}>{reportData.organizationName}</Text>
            </Text>

            <Text style={styles.signature}>
              {'\n'}___________________________________
            </Text>
            <Text style={styles.signature}>
              Ms...............................
            </Text>
            <Text style={styles.signatureTitle}>
              Presiding Officer{'\n'}
              (Internal Complaints Committee)
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.downloadButton]}
              onPress={handleDownloadPDF}
              disabled={exportPDFMutation.isPending}
              activeOpacity={0.8}
            >
              <Download size={20} color="#1e3a8a" />
              <Text style={styles.downloadButtonText}>Download PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.submitButton]}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Send size={20} color="#ffffff" />
              <Text style={styles.submitButtonText}>Submit Report</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  yearSelector: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  yearLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 12,
  },
  yearButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  yearButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  yearButtonActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  yearButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  yearButtonTextActive: {
    color: '#ffffff',
  },
  generateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  generateTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  generateSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1e3a8a',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  reportCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportSubject: {
    fontSize: 13,
    lineHeight: 20,
    color: '#374151',
    marginBottom: 16,
  },
  reportSubjectBold: {
    fontWeight: '700' as const,
    color: '#111827',
  },
  reportGreeting: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
  },
  reportText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#374151',
    marginBottom: 16,
  },
  bold: {
    fontWeight: '700' as const,
    color: '#111827',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 20,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
  },
  table: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tableHeader: {
    backgroundColor: '#f9fafb',
  },
  tableCell: {
    flex: 1,
    padding: 12,
    fontSize: 12,
    color: '#374151',
  },
  tableHeaderCell: {
    fontWeight: '700' as const,
    color: '#111827',
  },
  tableCellValue: {
    flex: 0.3,
    padding: 12,
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
    fontWeight: '600' as const,
  },
  notApplicable: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginBottom: 16,
    textAlign: 'center',
    paddingVertical: 20,
  },
  presidingOfficer: {
    backgroundColor: '#fef3c7',
    fontWeight: '700' as const,
  },
  external: {
    backgroundColor: '#fef3c7',
    fontWeight: '600' as const,
  },
  signature: {
    fontSize: 14,
    color: '#374151',
    marginTop: 24,
  },
  signatureTitle: {
    fontSize: 14,
    color: '#374151',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
  },
  downloadButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#1e3a8a',
  },
  downloadButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  submitButton: {
    backgroundColor: '#1e3a8a',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#ffffff',
  },
});

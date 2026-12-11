import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo } from 'react';
import { SecureFile } from '@/components/upload/SecureFileUpload';

export interface ComplaintPerson {
  id: string;
  name: string;
  department: string;
  designation: string;
  location: string;
  employeeId: string;
}

export type ReportType = 'complaint' | 'safety';
export type SeverityLevel = 'low' | 'medium' | 'high';

export interface ComplaintFormData {
  reportType: ReportType;
  categoryId: string | null;
  categoryName: string | null;
  subCategoryId: string | null;
  subCategoryName: string | null;
  safetyCategories: {id: string; name: string}[];
  severity: SeverityLevel | null;
  title: string;
  description: string;
  location: string;
  projectlocation: string;
  date: string;
  time: string;
  people: ComplaintPerson[];
  files: SecureFile[];
  noEvidenceVerbal: boolean;
  isAnonymous: boolean;
  userName: string;
  personInvolved: string;
}

export const [ComplaintProvider, useComplaint] = createContextHook(() => {
  const [formData, setFormData] = useState<ComplaintFormData>({
    reportType: 'complaint',
    categoryId: null,
    categoryName: null,
    subCategoryId: null,
    subCategoryName: null,
    safetyCategories: [],
    severity: null,
    title: '',
    description: '',
    location: '',
    projectlocation: '',
    date: '',
    time: '',
    people: [],
    files: [],
    noEvidenceVerbal: false,
    isAnonymous: true,
    userName: '',
    personInvolved: '',
  });

  const updateCategory = useCallback((categoryId: string, categoryName: string, subCategoryId: string, subCategoryName: string) => {
    setFormData(prev => ({
      ...prev,
      categoryId,
      categoryName,
      subCategoryId,
      subCategoryName,
    }));
  }, []);

  const setReportType = useCallback((reportType: ReportType) => {
    setFormData(prev => ({
      ...prev,
      reportType,
    }));
  }, []);

  const updateSafetyCategories = useCallback((categories: {id: string; name: string}[]) => {
    setFormData(prev => ({
      ...prev,
      safetyCategories: categories,
    }));
  }, []);

  const updateSeverity = useCallback((severity: SeverityLevel) => {
    setFormData(prev => ({
      ...prev,
      severity,
    }));
  }, []);

  const updateDetails = useCallback((title: string, description: string, location: string, projectlocation: string, date: string, time: string, isAnonymous: boolean, userName: string, personInvolved: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      description,
      location,
      projectlocation,
      date,
      time,
      isAnonymous,
      userName,
      personInvolved,
    }));
  }, []);

  const updatePeople = useCallback((people: ComplaintPerson[]) => {
    setFormData(prev => ({
      ...prev,
      people,
    }));
  }, []);

  const updateFiles = useCallback((files: SecureFile[]) => {
    setFormData(prev => ({
      ...prev,
      files,
    }));
  }, []);

  const updateNoEvidenceVerbal = useCallback((noEvidenceVerbal: boolean) => {
    setFormData(prev => ({
      ...prev,
      noEvidenceVerbal,
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      reportType: 'complaint',
      categoryId: null,
      categoryName: null,
      subCategoryId: null,
      subCategoryName: null,
      safetyCategories: [],
      severity: null,
      title: '',
      description: '',
      location: '',
      projectlocation: '',
      date: '',
      time: '',
      people: [],
      files: [],
      noEvidenceVerbal: false,
      isAnonymous: true,
      userName: '',
      personInvolved: '',
    });
  }, []);

  return useMemo(() => ({
    formData,
    setReportType,
    updateCategory,
    updateSafetyCategories,
    updateSeverity,
    updateDetails,
    updatePeople,
    updateFiles,
    updateNoEvidenceVerbal,
    resetForm,
  }), [formData, setReportType, updateCategory, updateSafetyCategories, updateSeverity, updateDetails, updatePeople, updateFiles, updateNoEvidenceVerbal, resetForm]);
});

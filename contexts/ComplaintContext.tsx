import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo } from 'react';
import { SecureFile } from '@/components/upload/SecureFileUpload';

export interface ComplaintPerson {
  id: string;
  name: string;
  department: string;
  designation: string;
  location: string;
}

export interface ComplaintFormData {
  categoryId: string | null;
  categoryName: string | null;
  subCategoryId: string | null;
  subCategoryName: string | null;
  title: string;
  description: string;
  location: string;
  date: string;
  people: ComplaintPerson[];
  files: SecureFile[];
  isAnonymous: boolean;
  userName: string;
}

export const [ComplaintProvider, useComplaint] = createContextHook(() => {
  const [formData, setFormData] = useState<ComplaintFormData>({
    categoryId: null,
    categoryName: null,
    subCategoryId: null,
    subCategoryName: null,
    title: '',
    description: '',
    location: '',
    date: '',
    people: [],
    files: [],
    isAnonymous: true,
    userName: '',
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

  const updateDetails = useCallback((title: string, description: string, location: string, date: string, isAnonymous: boolean, userName: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      description,
      location,
      date,
      isAnonymous,
      userName,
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

  const resetForm = useCallback(() => {
    setFormData({
      categoryId: null,
      categoryName: null,
      subCategoryId: null,
      subCategoryName: null,
      title: '',
      description: '',
      location: '',
      date: '',
      people: [],
      files: [],
      isAnonymous: true,
      userName: '',
    });
  }, []);

  return useMemo(() => ({
    formData,
    updateCategory,
    updateDetails,
    updatePeople,
    updateFiles,
    resetForm,
  }), [formData, updateCategory, updateDetails, updatePeople, updateFiles, resetForm]);
});

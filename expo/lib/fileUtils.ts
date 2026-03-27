export interface FileTypeInfo {
  extension: string;
  mimeType: string;
  icon: string;
  color: string;
  category: 'document' | 'image' | 'video' | 'audio' | 'other';
}

export const SUPPORTED_FILE_TYPES: Record<string, FileTypeInfo> = {
  'application/pdf': {
    extension: 'pdf',
    mimeType: 'application/pdf',
    icon: 'file-text',
    color: '#ef4444',
    category: 'document',
  },
  'application/msword': {
    extension: 'doc',
    mimeType: 'application/msword',
    icon: 'file-text',
    color: '#3b82f6',
    category: 'document',
  },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    extension: 'docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    icon: 'file-text',
    color: '#3b82f6',
    category: 'document',
  },
  'application/vnd.ms-excel': {
    extension: 'xls',
    mimeType: 'application/vnd.ms-excel',
    icon: 'file-spreadsheet',
    color: '#10b981',
    category: 'document',
  },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
    extension: 'xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    icon: 'file-spreadsheet',
    color: '#10b981',
    category: 'document',
  },
  'application/vnd.ms-powerpoint': {
    extension: 'ppt',
    mimeType: 'application/vnd.ms-powerpoint',
    icon: 'presentation',
    color: '#f59e0b',
    category: 'document',
  },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': {
    extension: 'pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    icon: 'presentation',
    color: '#f59e0b',
    category: 'document',
  },
  'image/jpeg': {
    extension: 'jpg',
    mimeType: 'image/jpeg',
    icon: 'image',
    color: '#8b5cf6',
    category: 'image',
  },
  'image/png': {
    extension: 'png',
    mimeType: 'image/png',
    icon: 'image',
    color: '#8b5cf6',
    category: 'image',
  },
  'image/gif': {
    extension: 'gif',
    mimeType: 'image/gif',
    icon: 'image',
    color: '#8b5cf6',
    category: 'image',
  },
  'image/webp': {
    extension: 'webp',
    mimeType: 'image/webp',
    icon: 'image',
    color: '#8b5cf6',
    category: 'image',
  },
  'video/mp4': {
    extension: 'mp4',
    mimeType: 'video/mp4',
    icon: 'video',
    color: '#ec4899',
    category: 'video',
  },
  'video/quicktime': {
    extension: 'mov',
    mimeType: 'video/quicktime',
    icon: 'video',
    color: '#ec4899',
    category: 'video',
  },
  'video/x-msvideo': {
    extension: 'avi',
    mimeType: 'video/x-msvideo',
    icon: 'video',
    color: '#ec4899',
    category: 'video',
  },
  'audio/mpeg': {
    extension: 'mp3',
    mimeType: 'audio/mpeg',
    icon: 'music',
    color: '#06b6d4',
    category: 'audio',
  },
  'audio/wav': {
    extension: 'wav',
    mimeType: 'audio/wav',
    icon: 'music',
    color: '#06b6d4',
    category: 'audio',
  },
  'audio/ogg': {
    extension: 'ogg',
    mimeType: 'audio/ogg',
    icon: 'music',
    color: '#06b6d4',
    category: 'audio',
  },
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_FILES = 10;

export function getFileTypeInfo(mimeType: string): FileTypeInfo {
  return SUPPORTED_FILE_TYPES[mimeType] || {
    extension: 'file',
    mimeType: mimeType,
    icon: 'file',
    color: '#6b7280',
    category: 'other',
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function validateFileType(mimeType: string): boolean {
  return mimeType in SUPPORTED_FILE_TYPES;
}

export function validateFileSize(size: number): boolean {
  return size <= MAX_FILE_SIZE;
}

export interface ValidationError {
  type: 'size' | 'type' | 'count';
  message: string;
}

export function validateFile(file: File, currentFileCount: number): ValidationError | null {
  if (currentFileCount >= MAX_FILES) {
    return {
      type: 'count',
      message: `Maximum ${MAX_FILES} files allowed`,
    };
  }

  if (!validateFileType(file.type)) {
    return {
      type: 'type',
      message: `File type ${file.type} is not supported`,
    };
  }

  if (!validateFileSize(file.size)) {
    return {
      type: 'size',
      message: `File size exceeds ${formatFileSize(MAX_FILE_SIZE)}`,
    };
  }

  return null;
}

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

export function createFilePreviewUrl(file: File): string | null {
  const fileTypeInfo = getFileTypeInfo(file.type);
  if (fileTypeInfo.category === 'image') {
    return URL.createObjectURL(file);
  }
  return null;
}

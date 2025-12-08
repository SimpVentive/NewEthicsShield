declare module 'expo-file-system' {
  export const documentDirectory: string | null;
  export const cacheDirectory: string | null;
  
  export interface FileSystemDownloadResult {
    uri: string;
    status: number;
    headers: Record<string, string>;
    md5?: string;
  }

  export interface DownloadResumable {
    downloadAsync(): Promise<FileSystemDownloadResult | undefined>;
  }

  export function createDownloadResumable(
    url: string,
    fileUri: string,
    options?: object,
    callback?: (data: { totalBytesWritten: number; totalBytesExpectedToWrite: number }) => void,
    resumeData?: string
  ): DownloadResumable;

  export function copyAsync(options: { from: string; to: string }): Promise<void>;
}

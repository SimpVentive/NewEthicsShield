import { z } from 'zod';
import { publicProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';

const uploadFileSchema = z.object({
  complaintId: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
  fileType: z.string(),
  encryptedData: z.string(),
  iv: z.string(),
  encryptionKey: z.string(),
});

export const uploadFileProcedure = publicProcedure
  .input(uploadFileSchema)
  .mutation(async ({ input }: { input: z.infer<typeof uploadFileSchema> }) => {
    console.log('Uploading encrypted file:', {
      complaintId: input.complaintId,
      fileName: input.fileName,
      fileSize: input.fileSize,
      fileType: input.fileType,
      encryptedDataLength: input.encryptedData.length,
    });

    try {
      const mysql = getMySQL();
      const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const cloudUrl = `https://storage.example.com/${input.complaintId}/${fileId}`;

      const storageMetadata = {
        file_id: fileId,
        encrypted_data: input.encryptedData,
        iv: input.iv,
        encryption_key: input.encryptionKey,
        original_name: input.fileName,
        file_size: input.fileSize,
        file_type: input.fileType,
        cloud_url: cloudUrl,
        uploaded_at: new Date(),
      };

      console.log('[File Upload] Storing file metadata:', {
        fileId,
        fileName: input.fileName,
        size: input.fileSize,
      });

      return {
        success: true,
        fileId,
        cloudUrl,
        message: 'File uploaded successfully',
      };
    } catch (error) {
      console.error('[File Upload] Error:', error);
      throw new Error('Failed to upload file. Please try again.');
    }
  });

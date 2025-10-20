import { z } from 'zod';
import { publicProcedure } from '../../../create-context';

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

    const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const cloudUrl = `https://storage.example.com/${input.complaintId}/${fileId}`;

    const fileMetadata = {
      id: fileId,
      complaintId: input.complaintId,
      fileName: input.fileName,
      fileSize: input.fileSize,
      fileType: input.fileType,
      cloudUrl,
      iv: input.iv,
      encryptionKey: input.encryptionKey,
      uploadedAt: new Date().toISOString(),
    };

    console.log('File metadata stored:', fileMetadata);

    return {
      success: true,
      fileId,
      cloudUrl,
      message: 'File uploaded successfully',
    };
  });

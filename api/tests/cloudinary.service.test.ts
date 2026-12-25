import { beforeEach, describe, expect, it, vi } from 'vitest';

const { uploadStreamMock, destroyMock, privateDownloadUrlMock } = vi.hoisted(
  () => ({
    uploadStreamMock: vi.fn(),
    destroyMock: vi.fn(),
    privateDownloadUrlMock: vi.fn(),
  })
);

vi.mock('../src/config/cloudinary.js', () => ({
  getCloudinary: () => ({
    uploader: {
      upload_stream: uploadStreamMock,
      destroy: destroyMock,
    },
    utils: {
      private_download_url: privateDownloadUrlMock,
    },
  }),
}));

import {
  uploadFile,
  deleteFile,
  generateSignedUrl,
} from '../src/services/cloudinary.service.js';

describe('cloudinary.service', () => {
  const buffer = Buffer.from('test-file');

  const publicId = 'pet-health-tracker/pets/test-image';

  const secureUrl =
    'https://res.cloudinary.com/test/image/upload/test-image.jpg';

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('uploadFile', () => {
    it('sube una foto de mascota correctamente', async () => {
      uploadStreamMock.mockImplementation((_options, callback) => ({
        end: vi.fn(() => {
          callback(undefined, {
            public_id: publicId,
            secure_url: secureUrl,
            resource_type: 'image',
            type: 'upload',
            format: 'jpg',
          });
        }),
      }));

      const result = await uploadFile(buffer, 'pets');

      expect(result).toMatchObject({
        publicId,
        url: secureUrl,
      });

      expect(uploadStreamMock).toHaveBeenCalledWith(
        expect.objectContaining({
          public_id: expect.stringMatching(/^pet-health-tracker\/pets\//),
          resource_type: 'image',
          type: 'upload',
          overwrite: false,
        }),
        expect.any(Function)
      );
    });

    it('sube un documento médico con acceso autenticado', async () => {
      uploadStreamMock.mockImplementation((_options, callback) => ({
        end: vi.fn(() => {
          callback(undefined, {
            public_id: 'pet-health-tracker/health-records/test-document',
            secure_url: secureUrl,
            resource_type: 'image',
            type: 'authenticated',
            format: 'pdf',
          });
        }),
      }));

      const result = await uploadFile(buffer, 'health-records');

      expect(result.publicId).toBe(
        'pet-health-tracker/health-records/test-document'
      );

      expect(uploadStreamMock).toHaveBeenCalledWith(
        expect.objectContaining({
          public_id: expect.stringMatching(
            /^pet-health-tracker\/health-records\//
          ),
          resource_type: 'image',
          type: 'authenticated',
        }),
        expect.any(Function)
      );
    });

    it('rechaza la operación si Cloudinary devuelve un error', async () => {
      uploadStreamMock.mockImplementation((_options, callback) => ({
        end: vi.fn(() => {
          callback(new Error('Cloudinary upload error'));
        }),
      }));

      await expect(uploadFile(buffer, 'pets')).rejects.toThrow();
    });
  });

  describe('deleteFile', () => {
    it('elimina correctamente una foto existente', async () => {
      destroyMock.mockResolvedValue({
        result: 'ok',
      });

      await deleteFile(publicId, 'upload');

      expect(destroyMock).toHaveBeenCalledWith(
        publicId,
        expect.objectContaining({
          resource_type: 'image',
          type: 'upload',
          invalidate: true,
        })
      );
    });

    it('elimina correctamente un documento médico', async () => {
      destroyMock.mockResolvedValue({
        result: 'ok',
      });

      const attachmentId = 'pet-health-tracker/health-records/test-document';

      await deleteFile(attachmentId, 'authenticated');

      expect(destroyMock).toHaveBeenCalledWith(
        attachmentId,
        expect.objectContaining({
          resource_type: 'image',
          type: 'authenticated',
          invalidate: true,
        })
      );
    });

    it('no falla si el archivo ya no existe', async () => {
      destroyMock.mockResolvedValue({
        result: 'not found',
      });

      await expect(deleteFile(publicId, 'upload')).resolves.not.toThrow();
    });
  });

  describe('generateSignedUrl', () => {
    it('genera una URL temporal para un documento médico', async () => {
      const signedUrl = 'https://api.cloudinary.com/test/signed-url';

      const attachmentId = 'pet-health-tracker/health-records/test-document';

      privateDownloadUrlMock.mockReturnValue(signedUrl);

      const result = await generateSignedUrl(attachmentId, 'pdf');

      expect(result).toBe(signedUrl);

      expect(privateDownloadUrlMock).toHaveBeenCalledWith(
        attachmentId,
        'pdf',
        expect.objectContaining({
          resource_type: 'image',
          type: 'authenticated',
          expires_at: expect.any(Number),
        })
      );
    });
  });
});

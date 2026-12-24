import { randomUUID } from 'node:crypto';

import { getCloudinary } from '../config/cloudinary.js';

type AssetCategory = 'pets' | 'health-records';

interface CloudinaryAsset {
  publicId: string;
  url: string;
  resourceType: 'image';
  deliveryType: 'upload' | 'authenticated';
}

export const uploadFile = async (
  buffer: Buffer,
  category: AssetCategory
): Promise<CloudinaryAsset> => {
  const cloudinary = getCloudinary();

  const deliveryType =
    category === 'health-records' ? 'authenticated' : 'upload';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: 'pet-health-tracker/' + category + '/' + randomUUID(),
        resource_type: 'image',
        type: deliveryType,
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          reject(new Error('Error uploading file to Cloudinary'));
          return;
        }

        resolve({
          publicId: result.public_id,
          url: result.secure_url,
          resourceType: 'image',
          deliveryType,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteFile = async (
  publicId: string,
  deliveryType: CloudinaryAsset['deliveryType']
): Promise<void> => {
  const cloudinary = getCloudinary();

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
    type: deliveryType,
    invalidate: true,
  });

  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error('Error deleting file from Cloudinary');
  }
};

export const generateSignedUrl = (publicId: string, format: string): string => {
  const cloudinary = getCloudinary();

  const expiresAt = Math.floor(Date.now() / 1000) + 300;

  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: 'image',
    type: 'authenticated',
    expires_at: expiresAt,
    attachment: false,
  });
};

import { v2 as cloudinary } from 'cloudinary';

import { env } from './env.js';

export const getCloudinary = () => {
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = env;

  if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
    throw new Error('Cloudinary configuration is incomplete');
  }

  cloudinary.config({
    cloud_name: cloudinaryCloudName,
    api_key: cloudinaryApiKey,
    api_secret: cloudinaryApiSecret,
    secure: true,
  });

  return cloudinary;
};

import imageCompression from 'browser-image-compression';
import api from './api.js';

const COMPRESSION_OPTIONS = {
  maxSizeMB: 1, // Compress to ~1MB
  maxWidthOrHeight: 1600,
  useWebWorker: true,
  fileType: 'image/webp',
};

/**
 * Validates file type and size before upload.
 */
export function validateImageFile(file, maxMB = 10) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (!allowed.includes(file.type)) {
    throw new Error('Only JPEG, PNG, or WebP images are allowed.');
  }

  const sizeMB = file.size / (1024 * 1024);
  if (sizeMB > maxMB) {
    throw new Error(`Image size exceeds the ${maxMB}MB limit.`);
  }

  return true;
}

/**
 * Compresses an image file in the browser before network transmission.
 */
export async function compressImage(file) {
  try {
    const compressed = await imageCompression(file, COMPRESSION_OPTIONS);
    return compressed;
  } catch (error) {
    console.warn('Image compression fallback to original file:', error);
    return file;
  }
}

/**
 * Uploads an image either directly to Cloudinary via signed payload
 * or through the server-side dev fallback.
 */
export async function uploadImageWithSignature(file, folder = 'recipes', onProgress = null) {
  validateImageFile(file);

  // Compress in browser
  const compressedFile = await compressImage(file);

  // Step 1: Request signature from authenticated backend
  const sigRes = await api.post('/uploads/signature', { folder });
  const sigData = sigRes.data;

  // Step 2A: Cloudinary direct signed upload
  if (sigData.signature && sigData.uploadUrl) {
    const formData = new FormData();
    formData.append('file', compressedFile);
    formData.append('api_key', sigData.apiKey);
    formData.append('timestamp', sigData.timestamp);
    formData.append('signature', sigData.signature);
    formData.append('folder', sigData.folder);

    // Direct browser upload to Cloudinary API
    const response = await fetch(sigData.uploadUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.error?.message || 'Failed to upload to Cloudinary.');
    }

    const result = await response.json();
    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height,
    };
  }

  // Step 2B: Local / Dev fallback upload
  const localFormData = new FormData();
  localFormData.append('image', compressedFile);

  const fallbackRes = await api.post('/uploads/file', localFormData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  return {
    url: fallbackRes.data.url,
    publicId: fallbackRes.data.publicId || '',
    isDevFallback: fallbackRes.data.isDevFallback,
  };
}

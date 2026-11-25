import crypto from 'crypto';
import { cloudinary, isConfigured } from '../config/cloudinary.js';
import { config } from '../config/env.js';

/**
 * Generates a signed Cloudinary upload payload for authenticated direct browser uploads.
 * This keeps the API Secret 100% on the server while allowing client direct-to-cloud uploads.
 */
export async function getUploadSignature(req, res, next) {
  try {
    const { folder = 'recipes' } = req.body;

    if (!isConfigured) {
      // Development mode fallback when Cloudinary API keys are not supplied in .env
      return res.status(200).json({
        success: true,
        isDevFallback: true,
        message: 'Cloudinary credentials not set in .env. Running in simulated upload mode.',
        uploadUrl: '/api/uploads/dev-mock',
      });
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const safeFolder = ['recipes', 'steps', 'avatars', 'reviews'].includes(folder)
      ? `recipe_platform/${folder}`
      : 'recipe_platform/recipes';

    const paramsToSign = {
      timestamp,
      folder: safeFolder,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      config.cloudinary.apiSecret
    );

    res.status(200).json({
      success: true,
      signature,
      timestamp,
      apiKey: config.cloudinary.apiKey,
      cloudName: config.cloudinary.cloudName,
      folder: safeFolder,
      uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudinary.cloudName}/image/upload`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Server-side multipart upload fallback using Multer + Cloudinary or data URI.
 */
export async function uploadSingleImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided.',
      });
    }

    if (isConfigured) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;

      const uploadResult = await cloudinary.uploader.upload(dataURI, {
        folder: 'recipe_platform/recipes',
        resource_type: 'image',
      });

      return res.status(200).json({
        success: true,
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
        format: uploadResult.format,
        width: uploadResult.width,
        height: uploadResult.height,
      });
    }

    // Dev fallback: return a data URI so images work immediately even without Cloudinary keys
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    res.status(200).json({
      success: true,
      url: dataURI,
      publicId: `dev_${Date.now()}`,
      isDevFallback: true,
    });
  } catch (error) {
    next(error);
  }
}

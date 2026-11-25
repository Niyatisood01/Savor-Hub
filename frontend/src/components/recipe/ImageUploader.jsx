import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Image, X, Loader2, CheckCircle2 } from 'lucide-react';
import { uploadImageWithSignature } from '../../services/uploadService.js';
import { useToast } from '../../context/ToastContext.jsx';

export const ImageUploader = ({
  value = '',
  onChange,
  folder = 'recipes',
  label = 'Upload Recipe Cover Image',
  aspectRatio = 'aspect-[16/9]',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [preview, setPreview] = useState(value);
  const toast = useToast();

  const onDrop = async (acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      toast.error('Invalid file. Only JPEG, PNG, or WebP images up to 10MB are allowed.');
      return;
    }

    const file = acceptedFiles[0];
    if (!file) return;

    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setIsUploading(true);
    setUploadProgress(10);

    try {
      const uploadRes = await uploadImageWithSignature(file, folder, (progress) => {
        setUploadProgress(progress);
      });

      setPreview(uploadRes.url);
      onChange(uploadRes.url, uploadRes.publicId);
      toast.success('Image compressed and uploaded successfully!');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
      setPreview(value);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    setPreview('');
    onChange('', '');
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
    multiple: false,
    disabled: isUploading,
  });

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
          {label}
        </label>
      )}

      <div
        {...getRootProps()}
        className={`relative ${aspectRatio} rounded-2xl border-2 border-dashed overflow-hidden flex flex-col items-center justify-center p-6 text-center cursor-pointer transition ${
          isDragActive
            ? 'border-primary-600 bg-primary-50/50'
            : preview
            ? 'border-stone-200 bg-stone-100 hover:border-primary-400'
            : 'border-stone-300 hover:border-primary-500 bg-white hover:bg-stone-50'
        }`}
      >
        <input {...getInputProps()} />

        {preview ? (
          <>
            <img
              src={preview}
              alt="Uploaded preview"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition flex items-center justify-center gap-3">
              <span className="px-3 py-1.5 rounded-xl bg-white/90 text-xs font-semibold text-stone-800 shadow-sm">
                Click to Change Image
              </span>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
                title="Remove Image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center pointer-events-none">
            <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-stone-800">
              {isDragActive ? 'Drop image here' : 'Drag & drop image here, or browse'}
            </p>
            <p className="text-xs text-stone-400 mt-1">
              Supports JPEG, PNG, WebP • Auto-compressed up to 10MB
            </p>
          </div>
        )}

        {/* Uploading overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white p-4">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-2" />
            <p className="text-xs font-semibold">Compressing & Uploading...</p>
            {uploadProgress > 0 && (
              <div className="w-32 bg-stone-700 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

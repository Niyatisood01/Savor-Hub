/**
 * Generates an optimized Cloudinary transformation URL, or applies fallback params for Unsplash.
 * Uses automatic format (f_auto) and quality (q_auto) optimization.
 */
export function getOptimizedImageUrl(url, options = {}) {
  if (!url) return 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80';

  const { width = 800, height, crop = 'fill', quality = 'auto' } = options;

  // Cloudinary URL transformation
  if (url.includes('res.cloudinary.com')) {
    const parts = url.split('/upload/');
    if (parts.length === 2) {
      let transforms = `f_auto,q_${quality},w_${width}`;
      if (height) transforms += `,h_${height},c_${crop}`;
      return `${parts[0]}/upload/${transforms}/${parts[1]}`;
    }
  }

  // Unsplash URL optimization
  if (url.includes('images.unsplash.com')) {
    try {
      const u = new URL(url);
      u.searchParams.set('auto', 'format');
      u.searchParams.set('fit', 'crop');
      u.searchParams.set('w', width.toString());
      u.searchParams.set('q', '80');
      if (height) u.searchParams.set('h', height.toString());
      return u.toString();
    } catch {
      return url;
    }
  }

  return url;
}

/* =========================================================
   IMAGE UTILS - COMPLETE VERSION
   Supports all existing imports: getImageUrl, getRandomImage, etc.
   ========================================================= */

/* ---------------------------------------------------------
   MASTER IMAGE LIST (PUBLIC FOLDER)
   --------------------------------------------------------- */
const bedroomImages = [
  '/images/p1.jpg',
  '/images/p2.jpg',
  '/images/p3.jpg',
  '/images/p4.jpg',
  '/images/p5.jpg',
  '/images/p6.jpg',
  '/images/p7.jpg',
  '/images/p8.jpg',
  '/images/p9.jpg',
  '/images/p10.jpg',
  '/images/a1.jpg',
  '/images/a2.jpg',
  '/images/a3.jpg',
  '/images/a4.jpg',
  '/images/a5.jpg'
];

// Backend origin for serving uploaded files (/uploads/*)
// You can override this with Vite env:
//   VITE_BACKEND_ORIGIN=http://localhost:5000
const BACKEND_ORIGIN =
  (typeof import.meta !== 'undefined' && import.meta.env && (import.meta.env.VITE_BACKEND_ORIGIN || import.meta.env.VITE_BACKEND_URL)) ||
  'http://localhost:5000';

/* ---------------------------------------------------------
   GET IMAGE URL - FIXED FOR PropertyCard.jsx
   This is the function PropertyCard.jsx is trying to import
   --------------------------------------------------------- */
export const getImageUrl = (imagePath, index = 0) => {
  // If no image path provided, use fallback from bedroomImages
  if (!imagePath || imagePath.trim() === '') {
    return bedroomImages[index % bedroomImages.length];
  }
  
  // Full URL
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // Uploaded files are served by backend, not Vite dev server
  if (imagePath.startsWith('/uploads/')) {
    return `${BACKEND_ORIGIN}${imagePath}`;
  }

  // Public assets from frontend (e.g. /images/...)
  if (imagePath.startsWith('/')) {
    return imagePath;
  }
  
  // If it's a relative path from backend, add /uploads prefix
  if (imagePath.includes('.jpg') || imagePath.includes('.jpeg') || 
      imagePath.includes('.png') || imagePath.includes('.JPG')) {
    return `${BACKEND_ORIGIN}/uploads/${imagePath}`;
  }
  
  // Fallback to bedroom image
  return bedroomImages[index % bedroomImages.length];
};

/* ---------------------------------------------------------
   GET THUMBNAIL URL (if needed by PropertyCard)
   --------------------------------------------------------- */
export const getThumbnailUrl = (imagePath, index = 0) => {
  if (!imagePath) {
    return bedroomImages[index % bedroomImages.length];
  }
  
  // Check if already a thumbnail
  if (imagePath.includes('_thumb')) {
    return getImageUrl(imagePath, index);
  }
  
  // Try to create thumbnail path
  const lastDot = imagePath.lastIndexOf('.');
  if (lastDot !== -1) {
    const base = imagePath.substring(0, lastDot);
    const ext = imagePath.substring(lastDot);
    const thumbPath = `${base}_thumb${ext}`;
    return getImageUrl(thumbPath, index);
  }
  
  return getImageUrl(imagePath, index);
};

/* ---------------------------------------------------------
   SINGLE IMAGE BY INDEX
   --------------------------------------------------------- */
export const getBedroomImage = (index = 0) => {
  return bedroomImages[index % bedroomImages.length];
};

/* ---------------------------------------------------------
   MULTIPLE BEDROOM IMAGES LIST
   --------------------------------------------------------- */
export const getBedroomImagesList = (count = 3) => {
  return Array.from({ length: count }, (_, i) =>
    bedroomImages[i % bedroomImages.length]
  );
};

/* ---------------------------------------------------------
   RANDOM IMAGE (ALIAS)
   --------------------------------------------------------- */
export const getRandomImage = (index = 0) => {
  return bedroomImages[index % bedroomImages.length];
};

/* ---------------------------------------------------------
   RANDOM IMAGE LIST (ALIAS)
   --------------------------------------------------------- */
export const getRandomImages = (count = 3) => {
  return getBedroomImagesList(count);
};

/* ---------------------------------------------------------
   DEFAULT PROPERTY IMAGE
   --------------------------------------------------------- */
export const getDefaultPropertyImage = () => {
  return '/images/a1.jpg'; // or any default image
};

/* ---------------------------------------------------------
   IMAGE ERROR HANDLER
   --------------------------------------------------------- */
export const handleImageError = (e, index = 0) => {
  if (!e || !e.target) return;

  const fallback = getBedroomImage(index);

  // Prevent infinite loop
  if (e.target.src !== fallback && !e.target.src.includes(fallback)) {
    e.target.src = fallback;
  }

  e.target.onerror = null;
};

/* ---------------------------------------------------------
   PROCESS PROPERTY IMAGES
   Helper function to process property image arrays
   --------------------------------------------------------- */
export const processPropertyImages = (images = [], defaultCount = 3) => {
  if (!images || images.length === 0) {
    return getBedroomImagesList(defaultCount);
  }
  
  return images.map((img, index) => {
    if (typeof img === 'string') {
      return getImageUrl(img, index);
    } else if (img && img.url) {
      return getImageUrl(img.url, index);
    }
    return getBedroomImage(index);
  });
};

/* ---------------------------------------------------------
   DEFAULT EXPORT (optional, for backward compatibility)
   --------------------------------------------------------- */
const imageUtils = {
  getImageUrl,
  getThumbnailUrl,
  getBedroomImage,
  getBedroomImagesList,
  getRandomImage,
  getRandomImages,
  getDefaultPropertyImage,
  handleImageError,
  processPropertyImages
};

export default imageUtils;
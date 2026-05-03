export const API_BASE_URL = "http://127.0.0.1:8000";



export const IMAGE_BASE_URL = "http://127.0.0.1:8000";


export const getImageUrl = (relativePath) => {
  if (!relativePath) return null;
  const cleanedRelativePath = relativePath.startsWith('/') ? relativePath.substring(1) : relativePath;
  return `${IMAGE_BASE_URL}/${cleanedRelativePath}`;
};



export const BASE_BIO_TEXT = "Writer, thinker, and creativity explorer. Sharing stories one word at a time."



export const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
};

export const getImageUrl = (image: string | undefined): string => {
  const fallback = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
  
  if (!image || image === '' || image.includes('no-photo.jpg')) {
    return fallback;
  }
  
  if (image.startsWith('http')) {
    return image;
  }
  
  // Clean up potential double 'uploads' or leading slashes
  let cleanPath = image;
  if (cleanPath.startsWith('uploads/')) {
    cleanPath = cleanPath.replace('uploads/', '');
  }
  if (cleanPath.startsWith('/')) {
    cleanPath = cleanPath.substring(1);
  }
  
  return `http://localhost:5000/uploads/${cleanPath}`;
};

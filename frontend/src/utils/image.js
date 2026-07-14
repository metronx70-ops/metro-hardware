// Product images are stored as absolute Cloudinary URLs, so this is a simple
// pass-through. Kept as a helper so call sites have a single place to adapt if
// the storage location ever changes again.
export function imageUrl(path) {
  return path || null;
}

// Simple inline placeholder used when a product has no image. encodeURIComponent
// handles the '#' in the color values so the data URI stays valid.
export const PRODUCT_PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">' +
      '<rect width="200" height="200" fill="#eef1f5"/>' +
      '<text x="50%" y="50%" font-family="sans-serif" font-size="14" fill="#9aa1ac" ' +
      'text-anchor="middle" dominant-baseline="middle">No image</text></svg>'
  );

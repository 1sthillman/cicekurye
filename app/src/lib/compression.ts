/**
 * Data Compression Utilities
 * Bandwidth optimizasyonu için veri sıkıştırma
 * 
 * Simple LZ-based compression (no external dependencies)
 */

/**
 * Compress string data
 */
export const compress = (data: string): string => {
  if (!data || data.length === 0) return data;
  
  try {
    // Simple run-length encoding + dictionary compression
    const dict: Record<string, number> = {};
    let dictSize = 256;
    let result = '';
    let current = '';
    
    for (let i = 0; i < data.length; i++) {
      const char = data[i];
      const combined = current + char;
      
      if (dict[combined] !== undefined) {
        current = combined;
      } else {
        if (current.length > 0) {
          result += String.fromCharCode(
            dict[current] !== undefined ? dict[current] : current.charCodeAt(0)
          );
        }
        
        if (dictSize < 65536) {
          dict[combined] = dictSize++;
        }
        
        current = char;
      }
    }
    
    if (current.length > 0) {
      result += String.fromCharCode(
        dict[current] !== undefined ? dict[current] : current.charCodeAt(0)
      );
    }
    
    // Base64 encode for safe transport - use safer encoding
    try {
      // Convert to UTF-8 bytes then base64
      const utf8Bytes = new TextEncoder().encode(result);
      // Handle large arrays by chunking
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < utf8Bytes.length; i += chunkSize) {
        const chunk = utf8Bytes.slice(i, i + chunkSize);
        binary += String.fromCharCode(...chunk);
      }
      const base64 = btoa(binary);
      return base64;
    } catch (e) {
      // Fallback: just return original (silently)
      return data;
    }
  } catch (error) {
    console.error('Compression error:', error);
    return data; // Return original if compression fails
  }
};

/**
 * Decompress string data
 */
export const decompress = (compressed: string): string => {
  if (!compressed || compressed.length === 0) return compressed;
  
  try {
    // Base64 decode - use safer decoding
    let decoded: string;
    try {
      const base64Decoded = atob(compressed);
      const utf8Bytes = Uint8Array.from(base64Decoded, c => c.charCodeAt(0));
      decoded = new TextDecoder().decode(utf8Bytes);
    } catch (e) {
      // Fallback: return original (silently)
      return compressed;
    }
    
    const dict: Record<number, string> = {};
    let dictSize = 256;
    let result = '';
    let current = '';
    
    for (let i = 0; i < decoded.length; i++) {
      const code = decoded.charCodeAt(i);
      
      let entry: string;
      if (dict[code] !== undefined) {
        entry = dict[code];
      } else if (code === dictSize) {
        entry = current + current[0];
      } else {
        entry = String.fromCharCode(code);
      }
      
      result += entry;
      
      if (current.length > 0 && dictSize < 65536) {
        dict[dictSize++] = current + entry[0];
      }
      
      current = entry;
    }
    
    return result;
  } catch (error) {
    console.error('Decompression error:', error);
    return compressed; // Return original if decompression fails
  }
};

/**
 * Compress object (JSON)
 */
export const compressObject = <T>(obj: T): string => {
  try {
    const json = JSON.stringify(obj);
    return compress(json);
  } catch (error) {
    console.error('Object compression error:', error);
    return JSON.stringify(obj);
  }
};

/**
 * Decompress to object
 */
export const decompressObject = <T>(compressed: string): T | null => {
  try {
    if (!compressed || compressed === 'undefined' || compressed === 'null') {
      return null;
    }
    const json = decompress(compressed);
    if (!json || json === 'undefined' || json === 'null') {
      return null;
    }
    return JSON.parse(json) as T;
  } catch (error) {
    return null;
  }
};

/**
 * Calculate compression ratio
 */
export const getCompressionRatio = (original: string, compressed: string): string => {
  if (!original || !compressed) return '0';
  return ((1 - compressed.length / original.length) * 100).toFixed(2);
};

/**
 * Check if compression is beneficial
 */
export const shouldCompress = (data: string, minSize: number = 1024): boolean => {
  // Only compress if data is larger than minSize (default 1KB)
  return data.length >= minSize;
};

/**
 * Smart compress - only compress if beneficial
 */
export const smartCompress = (data: string): { compressed: string; isCompressed: boolean } => {
  if (!shouldCompress(data)) {
    return { compressed: data, isCompressed: false };
  }
  
  const compressed = compress(data);
  
  // If compressed is larger, return original
  if (compressed.length >= data.length) {
    return { compressed: data, isCompressed: false };
  }
  
  return { compressed, isCompressed: true };
};

/**
 * Smart decompress - handle both compressed and uncompressed
 */
export const smartDecompress = (data: string, isCompressed: boolean): string => {
  if (!isCompressed) {
    return data;
  }
  
  return decompress(data);
};

/**
 * Compress array of objects
 */
export const compressArray = <T>(arr: T[]): string => {
  return compressObject(arr);
};

/**
 * Decompress to array
 */
export const decompressArray = <T>(compressed: string): T[] => {
  const result = decompressObject<T[]>(compressed);
  return result || [];
};

/**
 * Get size in bytes
 */
export const getByteSize = (str: string): number => {
  return new Blob([str]).size;
};

/**
 * Format bytes to human readable
 */
export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Compress image file
 * Reduces image size while maintaining quality
 */
export const compressImage = async (
  file: File,
  maxWidth: number = 1200,
  maxHeight: number = 1200,
  quality: number = 0.8
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        
        // Create canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }
        
        // Draw image
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to base64
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        
        console.log('🖼️ Image compressed:', {
          original: formatBytes(file.size),
          compressed: formatBytes(compressedBase64.length),
          ratio: ((1 - compressedBase64.length / file.size) * 100).toFixed(2) + '%'
        });
        
        resolve(compressedBase64);
      };
      
      img.onerror = () => {
        reject(new Error('Image load failed'));
      };
      
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => {
      reject(new Error('File read failed'));
    };
    
    reader.readAsDataURL(file);
  });
};

import { useState, useEffect } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeService } from '@/services/storeService';
import type { StoreProduct } from '@/types';

interface AddProductModalProps {
  product?: StoreProduct | null;
  onClose: () => void;
}

export function AddProductModal({ product, onClose }: AddProductModalProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    imageUrl: '',
    targetAudience: 'all' as 'flowerist' | 'courier' | 'all',
    stock: '',
    isActive: true,
  });

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title,
        description: product.description,
        price: product.price.toString(),
        imageUrl: product.imageUrl,
        targetAudience: product.targetAudience,
        stock: product.stock?.toString() || '',
        isActive: product.isActive,
      });
    }
  }, [product]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Lütfen bir resim dosyası seçin');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Resim boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    try {
      setUploading(true);
      const imageUrl = await storeService.uploadProductImage(file);
      setFormData(prev => ({ ...prev, imageUrl }));
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Resim yüklenemedi');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      alert('Ürün başlığı gereklidir');
      return;
    }
    
    if (!formData.description.trim()) {
      alert('Ürün açıklaması gereklidir');
      return;
    }
    
    if (!formData.price || parseFloat(formData.price) <= 0) {
      alert('Geçerli bir fiyat girin');
      return;
    }
    
    if (!formData.imageUrl) {
      alert('Ürün görseli gereklidir');
      return;
    }

    try {
      setLoading(true);
      
      const productData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        imageUrl: formData.imageUrl,
        targetAudience: formData.targetAudience,
        stock: formData.stock ? parseInt(formData.stock) : undefined,
        isActive: formData.isActive,
      };

      if (product) {
        await storeService.updateProduct(product.id, productData);
      } else {
        await storeService.createProduct(productData);
      }

      onClose();
    } catch (error) {
      console.error('Failed to save product:', error);
      alert('Ürün kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">
            {product ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Ürün Görseli
            </label>
            <div className="space-y-3">
              {formData.imageUrl && (
                <div className="relative w-full h-48 bg-slate-700 rounded-lg overflow-hidden">
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <label className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg cursor-pointer transition-colors">
                {uploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Yükleniyor...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    <span>{formData.imageUrl ? 'Görseli Değiştir' : 'Görsel Yükle'}</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Ürün Başlığı
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Örn: Premium Çiçek Paketi"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Açıklama
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Ürün hakkında detaylı bilgi..."
              required
            />
          </div>

          {/* Price and Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Fiyat (₺)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Stok (Opsiyonel)
              </label>
              <input
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Sınırsız"
              />
            </div>
          </div>

          {/* Target Audience */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Hedef Kitle
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, targetAudience: 'all' }))}
                className={`px-4 py-3 rounded-lg font-medium transition-all ${
                  formData.targetAudience === 'all'
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Tüm Kullanıcılar
              </button>
              
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, targetAudience: 'flowerist' }))}
                className={`px-4 py-3 rounded-lg font-medium transition-all ${
                  formData.targetAudience === 'flowerist'
                    ? 'bg-pink-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Çiçekçiler
              </button>
              
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, targetAudience: 'courier' }))}
                className={`px-4 py-3 rounded-lg font-medium transition-all ${
                  formData.targetAudience === 'courier'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Kuryeler
              </button>
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="text-slate-300 font-medium">
              Ürünü aktif olarak yayınla
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
              disabled={loading}
            >
              İptal
            </Button>
            
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading || uploading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                product ? 'Güncelle' : 'Ürünü Ekle'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

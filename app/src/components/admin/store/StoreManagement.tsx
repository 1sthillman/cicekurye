import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { storeProductService } from '@/services/storeProductService';
import { notificationService } from '@/services/notificationService';
import type { StoreProduct } from '@/types';
import { 
  Plus, Edit2, Trash2, Eye, EyeOff, Package, 
  Image as ImageIcon, DollarSign, Users, Search,
  X, Upload, Loader2
} from 'lucide-react';

export function StoreManagement() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<StoreProduct | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 0,
    imageUrl: '',
    targetAudience: 'all' as 'flowerist' | 'courier' | 'all',
    stock: undefined as number | undefined,
    isActive: true,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await storeProductService.listAllProducts();
      setProducts(data);
    } catch (error) {
      console.error('Ürünler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploading(true);
      
      // Dosya boyutunu kontrol et (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('Görsel çok büyük! Maksimum 5MB olmalı.');
        setUploading(false);
        return;
      }
      
      // Görseli sıkıştır ve base64'e çevir
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          // Canvas ile görseli yeniden boyutlandır ve sıkıştır
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Maksimum boyut 800px
          const maxSize = 800;
          if (width > height && width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            alert('Canvas desteklenmiyor');
            setUploading(false);
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          // JPEG olarak sıkıştır (kalite: 0.7)
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          
          // Boyutu kontrol et (Firebase limiti: 1MB)
          if (compressedBase64.length > 1048487) {
            // Daha fazla sıkıştır
            const moreCompressed = canvas.toDataURL('image/jpeg', 0.5);
            if (moreCompressed.length > 1048487) {
              alert('Görsel çok büyük! Daha küçük bir görsel seçin.');
              setUploading(false);
              return;
            }
            setFormData(prev => ({ ...prev, imageUrl: moreCompressed }));
          } else {
            setFormData(prev => ({ ...prev, imageUrl: compressedBase64 }));
          }
          
          setUploading(false);
        };
        img.onerror = () => {
          alert('Görsel yüklenemedi');
          setUploading(false);
        };
        img.src = reader.result as string;
      };
      reader.onerror = () => {
        console.error('Görsel okunamadı');
        alert('Görsel yüklenirken hata oluştu');
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Görsel yüklenemedi:', error);
      alert('Görsel yüklenirken hata oluştu');
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || formData.price <= 0) {
      alert('Lütfen tüm zorunlu alanları doldurun');
      return;
    }

    try {
      if (editingProduct) {
        await storeProductService.updateProduct(editingProduct.id, formData);
      } else {
        const productId = await storeProductService.createProduct(formData);
        
        // Bildirim gönder
        await sendProductNotification(productId, formData);
      }
      
      await loadProducts();
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error('Ürün kaydedilemedi:', error);
      alert('Ürün kaydedilirken hata oluştu');
    }
  };

  const sendProductNotification = async (productId: string, product: typeof formData) => {
    try {
      const targetRoles = product.targetAudience === 'all' 
        ? ['flowerist', 'courier'] 
        : [product.targetAudience];

      await notificationService.sendBulkNotification(
        {
          title: '🛍️ Yeni Ürün Eklendi!',
          message: `${product.title} - Mağazamızda yeni bir ürün sizleri bekliyor!`,
          type: 'store',
          priority: 'normal',
          imageUrl: product.imageUrl,
          data: {
            productId,
            action: 'view_store',
          },
        },
        targetRoles as ('flowerist' | 'courier')[]
      );
    } catch (error) {
      console.error('Bildirim gönderilemedi:', error);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Bu ürünü silmek istediğinizden emin misiniz?')) return;

    try {
      await storeProductService.deleteProduct(productId);
      await loadProducts();
    } catch (error) {
      console.error('Ürün silinemedi:', error);
      alert('Ürün silinirken hata oluştu');
    }
  };

  const toggleProductStatus = async (product: StoreProduct) => {
    try {
      await storeProductService.updateProduct(product.id, {
        isActive: !product.isActive,
      });
      await loadProducts();
    } catch (error) {
      console.error('Durum değiştirilemedi:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      price: 0,
      imageUrl: '',
      targetAudience: 'all',
      stock: undefined,
      isActive: true,
    });
    setEditingProduct(null);
  };

  const openEditModal = (product: StoreProduct) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      imageUrl: product.imageUrl || '',
      targetAudience: product.targetAudience,
      stock: product.stock,
      isActive: product.isActive,
    });
    setShowModal(true);
  };

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: products.length,
    active: products.filter(p => p.isActive).length,
    flowerist: products.filter(p => p.targetAudience === 'flowerist' || p.targetAudience === 'all').length,
    courier: products.filter(p => p.targetAudience === 'courier' || p.targetAudience === 'all').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-slate-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-slate-900 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600 p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Mağaza Yönetimi</h1>
            <p className="text-slate-300 mt-1">Ürünleri yönetin ve kullanıcılara gönderin</p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-5 h-5 mr-2" />
            Yeni Ürün Ekle
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Toplam Ürün</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
              </div>
              <Package className="w-10 h-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Aktif Ürün</p>
                <p className="text-3xl font-bold text-green-400 mt-1">{stats.active}</p>
              </div>
              <Eye className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Çiçekçi Ürünleri</p>
                <p className="text-3xl font-bold text-pink-400 mt-1">{stats.flowerist}</p>
              </div>
              <Users className="w-10 h-10 text-pink-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Kurye Ürünleri</p>
                <p className="text-3xl font-bold text-purple-400 mt-1">{stats.courier}</p>
              </div>
              <Users className="w-10 h-10 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Ürün ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="bg-slate-800 border-slate-700 overflow-hidden">
            {/* Product Image */}
            <div className="relative h-48 bg-slate-700">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-16 h-16 text-slate-600" />
                </div>
              )}
              
              {/* Status Badge */}
              <div className="absolute top-2 right-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  product.isActive 
                    ? 'bg-green-500 text-white' 
                    : 'bg-slate-600 text-slate-300'
                }`}>
                  {product.isActive ? 'Aktif' : 'Pasif'}
                </span>
              </div>

              {/* Target Audience Badge */}
              <div className="absolute top-2 left-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  product.targetAudience === 'flowerist' ? 'bg-pink-500 text-white' :
                  product.targetAudience === 'courier' ? 'bg-purple-500 text-white' :
                  'bg-blue-500 text-white'
                }`}>
                  {product.targetAudience === 'flowerist' ? 'Çiçekçi' :
                   product.targetAudience === 'courier' ? 'Kurye' : 'Tümü'}
                </span>
              </div>
            </div>

            <CardContent className="p-4">
              <h3 className="text-lg font-bold text-white mb-2">{product.title}</h3>
              <p className="text-slate-400 text-sm mb-4 line-clamp-2">{product.description}</p>
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center text-green-400">
                  <DollarSign className="w-5 h-5" />
                  <span className="text-xl font-bold">₺{product.price.toFixed(2)}</span>
                </div>
                
                {product.stock !== undefined && (
                  <div className="text-slate-400 text-sm">
                    Stok: {product.stock}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  onClick={() => toggleProductStatus(product)}
                  variant="outline"
                  size="sm"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  {product.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
                
                <Button
                  onClick={() => openEditModal(product)}
                  variant="outline"
                  size="sm"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                
                <Button
                  onClick={() => handleDelete(product.id)}
                  variant="outline"
                  size="sm"
                  className="flex-1 border-red-600 text-red-400 hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">
            {searchTerm ? 'Ürün bulunamadı' : 'Henüz ürün eklenmemiş'}
          </p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-700 flex items-center justify-between sticky top-0 bg-slate-800 z-10">
              <h2 className="text-2xl font-bold text-white">
                {editingProduct ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Ürün Görseli
                </label>
                <div className="flex gap-4">
                  {formData.imageUrl && (
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg border border-slate-600"
                    />
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                      className="hidden"
                      id="image-upload"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="image-upload"
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 text-white rounded-lg cursor-pointer hover:bg-slate-600 transition-colors"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Yükleniyor...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5" />
                          Görsel Yükle
                        </>
                      )}
                    </label>
                    <p className="text-xs text-slate-400 mt-2">
                      PNG, JPG veya WEBP (Max 5MB)
                    </p>
                  </div>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Ürün Başlığı *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Örn: Premium Çiçek Paketi"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Açıklama *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                  placeholder="Ürün hakkında detaylı bilgi..."
                  required
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Fiyat (₺) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                  required
                />
              </div>

              {/* Stock */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Stok (Opsiyonel)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData(prev => ({ 
                      ...prev, 
                      stock: val === '' ? undefined : parseInt(val) || 0
                    }));
                  }}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Boş bırakın (sınırsız)"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Stok miktarını girin veya boş bırakın (sınırsız)
                </p>
              </div>

              {/* Target Audience */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Hedef Kitle *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, targetAudience: 'all' }))}
                    className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                      formData.targetAudience === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    Tümü
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, targetAudience: 'flowerist' }))}
                    className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                      formData.targetAudience === 'flowerist'
                        ? 'bg-pink-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    Çiçekçi
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, targetAudience: 'courier' }))}
                    className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                      formData.targetAudience === 'courier'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    Kurye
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
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={uploading}
                >
                  {editingProduct ? 'Güncelle' : 'Oluştur'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

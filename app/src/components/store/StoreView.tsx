import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { storeProductService } from '@/services/storeProductService';
import type { StoreProduct } from '@/types';
import { 
  ShoppingBag, Package, DollarSign, X, 
  Check, AlertCircle, Loader2, Search
} from 'lucide-react';
import { useAuth } from '@/store';
import { showToast } from '@/components/common/ToastProvider';

export function StoreView() {
  const { user } = useAuth();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
  }, [user]);

  const loadProducts = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const userRole = user.role as 'flowerist' | 'courier';
      const data = await storeProductService.listProducts(userRole);
      setProducts(data);
    } catch (error) {
      console.error('Ürünler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedProduct || !user) return;

    // Check stock
    if (selectedProduct.stock !== undefined && selectedProduct.stock < quantity) {
      showToast.error('Yetersiz stok!');
      return;
    }

    try {
      setPurchasing(true);
      
      await storeProductService.createPurchase({
        productId: selectedProduct.id,
        userId: user.id,
        userName: user.name || 'Kullanıcı',
        userRole: user.role as 'flowerist' | 'courier',
        quantity,
        totalPrice: selectedProduct.price * quantity,
        status: 'pending',
      });

      showToast.success('✅ Satın alma talebiniz alındı! Admin onayından sonra işleme alınacaktır.');
      setSelectedProduct(null);
      setQuantity(1);
      await loadProducts();
    } catch (error) {
      console.error('Satın alma hatası:', error);
      showToast.error('❌ Satın alma işlemi başarısız oldu');
    } finally {
      setPurchasing(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-slate-400">Mağaza yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingBag className="w-8 h-8 text-white" />
            <h1 className="text-3xl font-bold text-white">Mağaza</h1>
          </div>
          <p className="text-blue-100">Size özel ürünler ve fırsatlar</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="max-w-7xl mx-auto mb-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Ürün ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-20 h-20 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">
              {searchTerm ? 'Ürün bulunamadı' : 'Henüz ürün bulunmuyor'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card 
                key={product.id} 
                className="bg-slate-800/50 backdrop-blur-sm border-slate-700 overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedProduct(product)}
              >
                {/* Product Image */}
                <div className="relative h-48 bg-slate-700 overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-16 h-16 text-slate-600" />
                    </div>
                  )}
                  
                  {/* Badge */}
                  <div className="absolute top-2 right-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${
                      product.targetAudience === 'flowerist' ? 'bg-pink-500/90 text-white' :
                      product.targetAudience === 'courier' ? 'bg-purple-500/90 text-white' :
                      'bg-blue-500/90 text-white'
                    }`}>
                      {product.targetAudience === 'flowerist' ? 'Çiçekçi' :
                       product.targetAudience === 'courier' ? 'Kurye' : 'Tümü'}
                    </span>
                  </div>

                  {/* Stock Badge */}
                  {product.stock !== undefined && product.stock < 10 && (
                    <div className="absolute top-2 left-2">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/90 text-white backdrop-blur-sm">
                        {product.stock === 0 ? 'Tükendi' : `${product.stock} Kaldı`}
                      </span>
                    </div>
                  )}
                </div>

                <CardContent className="p-4">
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">
                    {product.title}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                    {product.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-green-400">
                      <DollarSign className="w-5 h-5" />
                      <span className="text-xl font-bold">₺{product.price.toFixed(2)}</span>
                    </div>
                    
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProduct(product);
                      }}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? 'Tükendi' : 'Satın Al'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Purchase Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="p-6 border-b border-slate-700 flex items-center justify-between sticky top-0 bg-slate-800 z-10">
              <h2 className="text-2xl font-bold text-white">Ürün Detayı</h2>
              <button
                onClick={() => {
                  setSelectedProduct(null);
                  setQuantity(1);
                }}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Image */}
              {selectedProduct.imageUrl && (
                <div className="relative h-64 rounded-xl overflow-hidden bg-slate-700">
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Info */}
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {selectedProduct.title}
                </h3>
                <p className="text-slate-300 leading-relaxed">
                  {selectedProduct.description}
                </p>
              </div>

              {/* Price */}
              <div className="flex items-center gap-2 text-green-400">
                <DollarSign className="w-6 h-6" />
                <span className="text-3xl font-bold">₺{selectedProduct.price.toFixed(2)}</span>
              </div>

              {/* Stock Info */}
              {selectedProduct.stock !== undefined && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Package className="w-5 h-5" />
                  <span>Stok: {selectedProduct.stock} adet</span>
                </div>
              )}

              {/* Quantity Selector */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Adet
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={selectedProduct.stock}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setQuantity(Math.max(1, Math.min(selectedProduct.stock || 999, val)));
                    }}
                    className="w-20 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(selectedProduct.stock || 999, quantity + 1))}
                    className="w-10 h-10 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
                    disabled={selectedProduct.stock !== undefined && quantity >= selectedProduct.stock}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="bg-slate-700/50 rounded-xl p-4">
                <div className="flex items-center justify-between text-lg">
                  <span className="text-slate-300">Toplam:</span>
                  <span className="text-2xl font-bold text-green-400">
                    ₺{(selectedProduct.price * quantity).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-300">
                  Satın alma talebiniz admin onayına gönderilecektir. Onaylandıktan sonra ürün size ulaştırılacaktır.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    setSelectedProduct(null);
                    setQuantity(1);
                  }}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                  disabled={purchasing}
                >
                  İptal
                </Button>
                <Button
                  onClick={handlePurchase}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                  disabled={purchasing || selectedProduct.stock === 0}
                >
                  {purchasing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      İşleniyor...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Satın Al
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

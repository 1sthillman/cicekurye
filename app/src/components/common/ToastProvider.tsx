import { Toaster, toast } from 'react-hot-toast';
import { Flower2, Bike, CheckCircle, XCircle, Info, AlertTriangle } from 'lucide-react';

export const ToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 2000, // 2 saniye - kısa ve öz
        style: {
          background: '#fff',
          color: '#1a1a1a',
          padding: '16px',
          borderRadius: '16px',
          boxShadow: '0 10px 40px -10px rgba(45, 90, 39, 0.2)',
          border: '1px solid #e8e8e8',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#fff',
          },
        },
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fff',
          },
        },
      }}
    />
  );
};

// Custom toast functions with animations
export const showToast = {
  success: (message: string, title?: string) => {
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
        </div>
        <div>
          {title && <p className="font-semibold text-gray-900">{title}</p>}
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>,
      { icon: null }
    );
  },

  error: (message: string, title?: string) => {
    toast.error(
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
          <XCircle className="w-4 h-4 text-red-600" />
        </div>
        <div>
          {title && <p className="font-semibold text-gray-900">{title}</p>}
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>,
      { icon: null }
    );
  },

  info: (message: string, title?: string) => {
    toast(
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
          <Info className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          {title && <p className="font-semibold text-gray-900">{title}</p>}
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>,
      { icon: null }
    );
  },

  warning: (message: string, title?: string) => {
    toast(
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
        </div>
        <div>
          {title && <p className="font-semibold text-gray-900">{title}</p>}
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>,
      { 
        icon: null,
        style: {
          border: '1px solid #fcd34d',
        }
      }
    );
  },

  // Flower themed notification
  flowerSuccess: (message: string) => {
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center flex-shrink-0 animate-pulse">
          <Flower2 className="w-5 h-5 text-white" />
        </div>
        <div className="pt-1">
          <p className="font-semibold text-gray-900">Harika!</p>
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>,
      { 
        icon: null,
        duration: 2000, // Kısa
      }
    );
  },

  // Courier themed notification
  courierSuccess: (message: string) => {
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center flex-shrink-0">
          <Bike className="w-5 h-5 text-white animate-bounce" />
        </div>
        <div className="pt-1">
          <p className="font-semibold text-gray-900">Yola Cikildi!</p>
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </div>,
      { 
        icon: null,
        duration: 2000, // Kısa
      }
    );
  },

  // New order notification
  newOrder: (orderNumber: string, amount: number) => {
    toast(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center flex-shrink-0">
          <Flower2 className="w-5 h-5 text-white" />
        </div>
        <div className="pt-1">
          <p className="font-semibold text-gray-900">Yeni Siparis!</p>
          <p className="text-sm text-gray-600">{orderNumber} - TL {amount}</p>
        </div>
      </div>,
      { 
        icon: null,
        duration: 3000, // Biraz daha uzun - önemli
        style: {
          border: '2px solid #2d5a27',
        }
      }
    );
  },

  // Delivery notification
  deliveryUpdate: (status: string, address: string) => {
    const statusMessages: Record<string, string> = {
      'picked_up': 'Siparis alindi',
      'in_transit': 'Yolda',
      'delivered': 'Teslim edildi',
    };

    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center flex-shrink-0">
          <Bike className="w-5 h-5 text-white" />
        </div>
        <div className="pt-1">
          <p className="font-semibold text-gray-900">{statusMessages[status] || 'Guncelleme'}</p>
          <p className="text-sm text-gray-600 truncate max-w-[200px]">{address}</p>
        </div>
      </div>,
      { 
        icon: null,
        duration: 2000, // Kısa
      }
    );
  },
};

export default ToastProvider;

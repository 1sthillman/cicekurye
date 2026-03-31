import React, { createContext, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { User, Flowerist, Courier, Admin, Order, Notification, OrderStatus } from '@/types';

// State Types
interface AppState {
  // Auth
  isAuthenticated: boolean;
  user: User | Flowerist | Courier | Admin | null;
  userRole: 'flowerist' | 'courier' | 'admin' | null;
  
  // UI
  isLoading: boolean;
  sidebarOpen: boolean;
  activeTab: string;
  notifications: Notification[];
  unreadNotifications: number;
  
  // Data
  orders: Order[];
  selectedOrder: Order | null;
  availableOrders: Order[];
  myOrders: Order[];
  
  // Courier specific
  isOnline: boolean;
  currentLocation: { lat: number; lng: number } | null;
  
  // Stats
  stats: {
    totalOrders: number;
    pendingOrders: number;
    completedToday: number;
    revenue: number;
  };
}

type Action =
  | { type: 'LOGIN'; payload: { user: User | Flowerist | Courier | Admin; role: 'flowerist' | 'courier' | 'admin' } }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_USER'; payload: Partial<User | Flowerist | Courier | Admin> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_ACTIVE_TAB'; payload: string }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'SET_SELECTED_ORDER'; payload: Order | null }
  | { type: 'SET_AVAILABLE_ORDERS'; payload: Order[] }
  | { type: 'SET_MY_ORDERS'; payload: Order[] }
  | { type: 'UPDATE_ORDER_STATUS'; payload: { orderId: string; status: OrderStatus } }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'SET_NOTIFICATIONS'; payload: Notification[] }
  | { type: 'TOGGLE_ONLINE'; payload: boolean }
  | { type: 'SET_LOCATION'; payload: { lat: number; lng: number } }
  | { type: 'UPDATE_STATS'; payload: Partial<AppState['stats']> };

const initialState: AppState = {
  isAuthenticated: false,
  user: null,
  userRole: null,
  isLoading: false,
  sidebarOpen: true,
  activeTab: 'dashboard',
  notifications: [],
  unreadNotifications: 0,
  orders: [],
  selectedOrder: null,
  availableOrders: [],
  myOrders: [],
  isOnline: false,
  currentLocation: null,
  stats: {
    totalOrders: 0,
    pendingOrders: 0,
    completedToday: 0,
    revenue: 0,
  },
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        userRole: action.payload.role,
      };
    case 'LOGOUT':
      return initialState;
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_ORDERS':
      return { ...state, orders: action.payload };
    case 'SET_SELECTED_ORDER':
      return { ...state, selectedOrder: action.payload };
    case 'SET_AVAILABLE_ORDERS':
      return { ...state, availableOrders: action.payload };
    case 'SET_MY_ORDERS':
      return { ...state, myOrders: action.payload };
    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map(order =>
          order.id === action.payload.orderId
            ? { ...order, status: action.payload.status }
            : order
        ),
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
        unreadNotifications: state.unreadNotifications + 1,
      };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload ? { ...n, isRead: true } : n
        ),
        unreadNotifications: Math.max(0, state.unreadNotifications - 1),
      };
    case 'SET_NOTIFICATIONS':
      return {
        ...state,
        notifications: action.payload,
        unreadNotifications: action.payload.filter(n => !n.isRead).length,
      };
    case 'TOGGLE_ONLINE':
      return { ...state, isOnline: action.payload };
    case 'SET_LOCATION':
      return { ...state, currentLocation: action.payload };
    case 'UPDATE_STATS':
      return {
        ...state,
        stats: { ...state.stats, ...action.payload },
      };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

// Helper hooks
export function useAuth() {
  const { state, dispatch } = useApp();
  return {
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    userRole: state.userRole,
    login: (user: User | Flowerist | Courier | Admin, role: 'flowerist' | 'courier' | 'admin') =>
      dispatch({ type: 'LOGIN', payload: { user, role } }),
    logout: () => dispatch({ type: 'LOGOUT' }),
    updateUser: (userData: Partial<User | Flowerist | Courier | Admin>) =>
      dispatch({ type: 'UPDATE_USER', payload: userData }),
  };
}

export function useUI() {
  const { state, dispatch } = useApp();
  return {
    isLoading: state.isLoading,
    sidebarOpen: state.sidebarOpen,
    activeTab: state.activeTab,
    setLoading: (loading: boolean) => dispatch({ type: 'SET_LOADING', payload: loading }),
    toggleSidebar: () => dispatch({ type: 'TOGGLE_SIDEBAR' }),
    setActiveTab: (tab: string) => dispatch({ type: 'SET_ACTIVE_TAB', payload: tab }),
  };
}

export function useOrders() {
  const { state, dispatch } = useApp();
  return {
    orders: state.orders,
    selectedOrder: state.selectedOrder,
    availableOrders: state.availableOrders,
    myOrders: state.myOrders,
    setOrders: (orders: Order[]) => dispatch({ type: 'SET_ORDERS', payload: orders }),
    setSelectedOrder: (order: Order | null) => dispatch({ type: 'SET_SELECTED_ORDER', payload: order }),
    setAvailableOrders: (orders: Order[]) => dispatch({ type: 'SET_AVAILABLE_ORDERS', payload: orders }),
    setMyOrders: (orders: Order[]) => dispatch({ type: 'SET_MY_ORDERS', payload: orders }),
    updateOrderStatus: (orderId: string, status: OrderStatus) =>
      dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId, status } }),
  };
}

export function useNotifications() {
  const { state, dispatch } = useApp();
  return {
    notifications: state.notifications,
    unreadCount: state.unreadNotifications,
    addNotification: (notification: Notification) =>
      dispatch({ type: 'ADD_NOTIFICATION', payload: notification }),
    markAsRead: (id: string) => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id }),
    setNotifications: (notifications: Notification[]) =>
      dispatch({ type: 'SET_NOTIFICATIONS', payload: notifications }),
  };
}

export function useCourier() {
  const { state, dispatch } = useApp();
  return {
    isOnline: state.isOnline,
    currentLocation: state.currentLocation,
    toggleOnline: (online: boolean) => dispatch({ type: 'TOGGLE_ONLINE', payload: online }),
    setLocation: (location: { lat: number; lng: number }) =>
      dispatch({ type: 'SET_LOCATION', payload: location }),
  };
}

export function useStats() {
  const { state, dispatch } = useApp();
  return {
    stats: state.stats,
    updateStats: (stats: Partial<AppState['stats']>) => dispatch({ type: 'UPDATE_STATS', payload: stats }),
  };
}

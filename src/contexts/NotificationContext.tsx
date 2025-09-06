import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

interface NotificationContextType {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
  createOrderNotification: (orderId: string, status: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      setUnreadCount(0);
    }
  }, []);

  const createOrderNotification = useCallback(async (orderId: string, status: string) => {
    try {
      const statusMessages = {
        'PROCESSING': 'Your order is being processed',
        'OUT_FOR_DELIVERY': 'Your order is out for delivery',
        'SHIPPED': 'Your order has been shipped',
        'DELIVERED': 'Your order has been delivered',
        'CANCELLED': 'Your order has been cancelled'
      };

      const statusTitles = {
        'PROCESSING': 'Order Processing',
        'OUT_FOR_DELIVERY': 'Out for Delivery',
        'SHIPPED': 'Order Shipped',
        'DELIVERED': 'Order Delivered',
        'CANCELLED': 'Order Cancelled'
      };

      const message = statusMessages[status as keyof typeof statusMessages] || 'Order status updated';
      const title = statusTitles[status as keyof typeof statusTitles] || 'Order Update';

      await api.post('/notifications', {
        type: 'order',
        title,
        message,
        data: { orderId },
        actionUrl: `/order/${orderId}`,
        priority: status === 'DELIVERED' ? 'HIGH' : 'NORMAL',
        category: 'order'
      });

      // Refresh unread count after creating notification
      await refreshUnreadCount();
    } catch (error) {
      console.error('Error creating order notification:', error);
    }
  }, [refreshUnreadCount]);

  // Initial fetch of unread count
  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  const value = {
    unreadCount,
    refreshUnreadCount,
    createOrderNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

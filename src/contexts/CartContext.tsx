import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  shopId?: string;
  shopName?: string;
  maxQuantity?: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (productId: string, product: any, quantity?: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartTotal: () => number;
  getCartCount: () => number;
  isInCart: (productId: string) => boolean;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

const CART_STORAGE_KEY = 'cart_items';

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load cart from AsyncStorage on app start
  useEffect(() => {
    loadCartFromStorage();
  }, []);

  // Save cart to AsyncStorage whenever it changes
  useEffect(() => {
    saveCartToStorage();
  }, [cartItems]);

  const loadCartFromStorage = async () => {
    try {
      const savedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
    }
  };

  const saveCartToStorage = async () => {
    try {
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  };

  const addToCart = async (productId: string, product: any, quantity: number = 1) => {
    try {
      setLoading(true);
      
      // Check if item already exists in cart
      const existingItemIndex = cartItems.findIndex(item => item.productId === productId);
      
      if (existingItemIndex >= 0) {
        // Update quantity of existing item
        const updatedItems = [...cartItems];
        updatedItems[existingItemIndex].quantity += quantity;
        setCartItems(updatedItems);
      } else {
        // Add new item to cart
        const newCartItem: CartItem = {
          id: `cart_${productId}_${Date.now()}`,
          productId,
          name: product.name,
          price: product.price,
          quantity,
          imageUrl: product.imageUrl,
          shopId: product.shopId,
          shopName: product.seller?.shopName || product.seller?.name,
          maxQuantity: 99 // Default max quantity
        };
        
        setCartItems(prev => [...prev, newCartItem]);
      }

      // Sync with backend if user is authenticated
      try {
        await apiClient.post('/cart/add', {
          productId,
          quantity
        });
      } catch (error) {
        // Backend sync failed, but local cart is updated
        console.log('Backend cart sync failed:', error);
      }
      
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId: string) => {
    try {
      setLoading(true);
      setCartItems(prev => prev.filter(item => item.productId !== productId));
      
      // Sync with backend
      try {
        await apiClient.delete(`/cart/remove/${productId}`);
      } catch (error) {
        console.log('Backend cart sync failed:', error);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      setLoading(true);
      
      if (quantity <= 0) {
        await removeFromCart(productId);
        return;
      }
      
      setCartItems(prev => 
        prev.map(item => 
          item.productId === productId 
            ? { ...item, quantity }
            : item
        )
      );
      
      // Sync with backend
      try {
        await apiClient.put('/cart/update', {
          productId,
          quantity
        });
      } catch (error) {
        console.log('Backend cart sync failed:', error);
      }
    } catch (error) {
      console.error('Error updating cart quantity:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      setCartItems([]);
      await AsyncStorage.removeItem(CART_STORAGE_KEY);
      
      // Sync with backend
      try {
        await apiClient.delete('/cart/clear');
      } catch (error) {
        console.log('Backend cart sync failed:', error);
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const isInCart = (productId: string) => {
    return cartItems.some(item => item.productId === productId);
  };

  const contextValue: CartContextType = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    isInCart,
    loading
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

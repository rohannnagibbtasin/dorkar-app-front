import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '../api/client';
import { getToken } from '../utils/auth';

interface WishlistItem {
  id: string;
  addedAt: string;
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    images?: string[];
    media?: any;
    category?: {
      id: string;
      name: string;
    };
    seller?: {
      id: string;
      name: string;
    };
    createdAt: string;
    updatedAt: string;
  };
}

interface WishlistContextType {
  wishlist: WishlistItem[];
  isLoading: boolean;
  error: string | null;
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

interface WishlistProviderProps {
  children: ReactNode;
}

export const WishlistProvider: React.FC<WishlistProviderProps> = ({ children }) => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if user is authenticated
  const checkAuth = async (): Promise<boolean> => {
    const token = await getToken();
    return !!token;
  };

  // Fetch wishlist when component mounts
  useEffect(() => {
    const initializeWishlist = async () => {
      const isAuthenticated = await checkAuth();
      if (isAuthenticated) {
        refreshWishlist();
      }
    };
    
    initializeWishlist();
  }, []);

  const refreshWishlist = async (): Promise<void> => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get('/wishlist');
      setWishlist(response.data.wishlist || []);
    } catch (err: any) {
      console.error('Error fetching wishlist:', err);
      if (err.response?.status === 401) {
        setWishlist([]);
      } else {
        setError(err.response?.data?.error || 'Failed to fetch wishlist');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addToWishlist = async (productId: string): Promise<boolean> => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      setError('Please login to add items to wishlist');
      return false;
    }

    try {
      setError(null);
      const response = await apiClient.post('/wishlist/add', { productId });
      
      // Add the new item to local state
      if (response.data.wishlistItem) {
        setWishlist(prev => [response.data.wishlistItem, ...prev]);
      }
      
      return true;
    } catch (err: any) {
      console.error('Error adding to wishlist:', err);
      setError(err.response?.data?.error || 'Failed to add to wishlist');
      return false;
    }
  };

  const removeFromWishlist = async (productId: string): Promise<boolean> => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      setError('Please login to manage wishlist');
      return false;
    }

    try {
      setError(null);
      await apiClient.delete(`/wishlist/remove/${productId}`);
      
      // Remove the item from local state
      setWishlist(prev => prev.filter(item => item.product.id !== productId));
      
      return true;
    } catch (err: any) {
      console.error('Error removing from wishlist:', err);
      setError(err.response?.data?.error || 'Failed to remove from wishlist');
      return false;
    }
  };

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      setError('Please login to manage wishlist');
      return false;
    }

    try {
      setError(null);
      const response = await apiClient.post('/wishlist/toggle', { productId });
      
      if (response.data.isInWishlist) {
        // Item was added - refresh to get the full item data
        await refreshWishlist();
      } else {
        // Item was removed - remove from local state
        setWishlist(prev => prev.filter(item => item.product.id !== productId));
      }
      
      return response.data.isInWishlist;
    } catch (err: any) {
      console.error('Error toggling wishlist:', err);
      setError(err.response?.data?.error || 'Failed to update wishlist');
      return false;
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlist.some(item => item.product.id === productId);
  };

  const clearWishlist = async (): Promise<boolean> => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      setError('Please login to manage wishlist');
      return false;
    }

    try {
      setError(null);
      await apiClient.delete('/wishlist/clear');
      setWishlist([]);
      return true;
    } catch (err: any) {
      console.error('Error clearing wishlist:', err);
      setError(err.response?.data?.error || 'Failed to clear wishlist');
      return false;
    }
  };

  const wishlistCount = wishlist.length;

  const value: WishlistContextType = {
    wishlist,
    isLoading,
    error,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
    refreshWishlist,
    wishlistCount,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export { WishlistContext };
export type { WishlistItem };

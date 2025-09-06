import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Image,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigation } from '@react-navigation/native';
import api from '../api/client';
import { StarRating } from './StarRating';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  rating?: number;
  reviewCount?: number;
  category?: {
    id: string;
    name: string;
  };
  seller?: {
    id: string;
    name: string;
    shopName?: string;
    sellerName?: string;
    logo?: string;
  };
}

interface RecommendedProductsProps {
  productId: string;
  onProductPress?: (product: Product) => void;
}

const RecommendedProducts: React.FC<RecommendedProductsProps> = ({ 
  productId,
  onProductPress
}) => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Animation values for loading
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    if (loading) {
      // Start loading animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }
    
    fetchRecommendedProducts();
  }, [productId]);

  const fetchRecommendedProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/products/${productId}/recommended?limit=8`);
      const productsData = response.data.products || [];
      
      // Filter out any invalid products
      const validProducts = productsData.filter(
        (product: any) => product && product.id && product.name && typeof product.price === 'number'
      );
      
      setProducts(validProducts);
    } catch (error) {
      console.error('Error fetching recommended products:', error instanceof Error ? error.message : 'Unknown error');
      // Set empty array on error
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProductPress = (product: Product) => {
    if (onProductPress) {
      onProductPress(product);
    } else {
      // Default navigation to product screen
      (navigation as any).navigate('Product', { productId: product.id });
    }
  };

  const formatPrice = (price: number): string => {
    // Ensure price is a valid number
    const validPrice = typeof price === 'number' && !isNaN(price) ? price : 0;
    return `৳${validPrice.toLocaleString()}`;
  };

  const renderProductItem = ({ item: product }: { item: Product }) => {
    // Enhanced safety check to ensure product exists and has required fields
    if (!product || typeof product !== 'object' || !product.id || !product.name) {
      return null;
    }

    // Create absolutely safe text values
    const safeProductName = (() => {
      try {
        return product.name && typeof product.name === 'string' ? String(product.name).trim() : 'Product';
      } catch {
        return 'Product';
      }
    })();

    const safePrice = (() => {
      try {
        return typeof product.price === 'number' && !isNaN(product.price) ? product.price : 0;
      } catch {
        return 0;
      }
    })();

    const safeRating = (() => {
      try {
        return typeof product.rating === 'number' && !isNaN(product.rating) ? product.rating : 0;
      } catch {
        return 0;
      }
    })();

    const safeReviewCount = (() => {
      try {
        return typeof product.reviewCount === 'number' && !isNaN(product.reviewCount) ? product.reviewCount : 0;
      } catch {
        return 0;
      }
    })();

    const safeCategoryName = (() => {
      try {
        return product.category?.name && typeof product.category.name === 'string' ? String(product.category.name).trim() : '';
      } catch {
        return '';
      }
    })();

    const safeShopName = (() => {
      try {
        return product.seller?.shopName && typeof product.seller.shopName === 'string' ? String(product.seller.shopName).trim() : '';
      } catch {
        return '';
      }
    })();

    return (
      <TouchableOpacity
        style={[styles.productItem, { backgroundColor: colors.card }]}
        onPress={() => handleProductPress(product)}
        activeOpacity={0.7}
      >
        <View style={styles.productImageContainer}>
          {product.imageUrl ? (
            <Image 
              source={{ uri: product.imageUrl }} 
              style={styles.productImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: colors.secondary }]}>
              <Ionicons name="image-outline" size={24} color={colors.mutedForeground} />
            </View>
          )}
          
          {safeCategoryName && (
            <View style={[styles.categoryBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.categoryBadgeText, { color: colors.primary }]} numberOfLines={1}>
                {safeCategoryName}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.productInfo}>
          <Text 
            style={[styles.productName, { color: colors.foreground }]}
            numberOfLines={2}
          >
            {safeProductName}
          </Text>
          
          {safeRating > 0 && (
            <View style={styles.ratingContainer}>
              <StarRating rating={safeRating} size={12} />
              <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
                ({safeReviewCount.toString()})
              </Text>
            </View>
          )}
          
          <Text style={[styles.productPrice, { color: colors.primary }]}>
            {formatPrice(safePrice)}
          </Text>
          
          {safeShopName && (
            <Text style={[styles.shopName, { color: colors.mutedForeground }]} numberOfLines={1}>
              {safeShopName}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderLoadingSkeleton = () => {
    return (
      <FlatList
        data={Array.from({ length: 4 }, (_, index) => ({ id: `skeleton-${index}` }))}
        renderItem={({ item, index }) => (
          <Animated.View
            key={item.id}
            style={[
              styles.productItem,
              { 
                backgroundColor: colors.card,
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={[styles.skeletonProductImage, { backgroundColor: colors.secondary }]} />
            <View style={styles.productInfo}>
              <View style={[styles.skeletonProductTitle, { backgroundColor: colors.secondary }]} />
              <View style={[styles.skeletonRating, { backgroundColor: colors.secondary }]} />
              <View style={[styles.skeletonProductPrice, { backgroundColor: colors.secondary }]} />
              <View style={[styles.skeletonShopName, { backgroundColor: colors.secondary }]} />
            </View>
          </Animated.View>
        )}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.productsContainer}
        style={styles.productsScrollView}
      />
    );
  };

  // Don't render anything if no products and not loading
  if (!loading && products.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.sectionHeader}>
          <View style={styles.headerContent}>
            <Ionicons 
              name="sparkles" 
              size={20} 
              color={colors.mutedForeground} 
              style={styles.headerIcon}
            />
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              {language === 'bn' ? 'সম্পর্কিত পণ্য' : 'Related Products'}
            </Text>
          </View>
        </View>
        
        <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
          <Ionicons name="cube-outline" size={48} color={colors.mutedForeground} />
          <Text style={[styles.emptyStateText, { color: colors.mutedForeground }]}>
            {language === 'bn' ? 'কোন সম্পর্কিত পণ্য পাওয়া যায়নি' : 'No related products found'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <View style={styles.headerContent}>
          <Ionicons 
            name="sparkles" 
            size={20} 
            color={colors.primary} 
            style={styles.headerIcon}
          />
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {language === 'bn' ? 'সম্পর্কিত পণ্য' : 'Related Products'}
          </Text>
        </View>
        
        {!loading && products.length > 0 && (
          <TouchableOpacity
            style={[styles.seeMoreButton, { borderColor: colors.primary + '30' }]}
            onPress={() => {
              // Navigate to category or search results
              if (products[0]?.category) {
                (navigation as any).navigate('CategoryProducts', {
                  categoryId: products[0].category.id,
                  categoryName: products[0].category.name,
                });
              }
            }}
            activeOpacity={0.7}
          >
            <Text style={[styles.seeMoreText, { color: colors.primary }]}>
              {language === 'bn' ? 'আরো দেখুন' : 'See More'}
            </Text>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} style={styles.seeMoreIcon} />
          </TouchableOpacity>
        )}
      </View>

      {/* Products List */}
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productsContainer}
          style={styles.productsScrollView}
        >
          {(() => {
            const validProducts = products.filter(product => 
              product && 
              typeof product === 'object' && 
              product.id && 
              product.name && 
              typeof product.name === 'string' &&
              product.name.trim().length > 0
            );
            
            return validProducts.map((product, index) => (
              <View 
                key={`product-${product.id}`} 
                style={{ marginRight: index < validProducts.length - 1 ? 12 : 0 }}
              >
                {renderProductItem({ item: product })}
              </View>
            ));
          })()}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  seeMoreText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  seeMoreIcon: {
    marginLeft: 4,
  },
  productsScrollView: {
    paddingLeft: 16,
  },
  productsContainer: {
    paddingRight: 16,
  },
  productItem: {
    width: 140,
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImageContainer: {
    height: 100,
    width: '100%',
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: '600',
  },
  productInfo: {
    padding: 8,
  },
  productName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 16,
    minHeight: 32, // Ensure consistent height for 2 lines
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '500',
    marginLeft: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  shopName: {
    fontSize: 10,
    fontWeight: '500',
  },
  
  // Empty state styles
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyStateText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 12,
    textAlign: 'center',
  },
  
  // Skeleton styles
  skeletonProductImage: {
    width: '100%',
    height: 100,
  },
  skeletonProductTitle: {
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
    width: '90%',
  },
  skeletonRating: {
    height: 10,
    borderRadius: 5,
    marginBottom: 6,
    width: '70%',
  },
  skeletonProductPrice: {
    height: 14,
    borderRadius: 7,
    marginBottom: 4,
    width: '60%',
  },
  skeletonShopName: {
    height: 10,
    borderRadius: 5,
    width: '50%',
  },
});

export default RecommendedProducts;

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigation } from '@react-navigation/native';
import api from '../api/client';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
}

interface Category {
  id: string;
  name: string;
  nameLocal?: string;
  icon?: string;
  description?: string;
}

interface CategoryWithProductsProps {
  onProductPress: (product: { id: string; name: string; price: number; image: string }) => void;
}

const CategoryWithProducts: React.FC<CategoryWithProductsProps> = ({ 
  onProductPress
}) => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const [categories, setCategories] = useState<Category[]>([]);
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
    
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesResponse, productsResponse] = await Promise.all([
        api.get('/categories'),
        api.get('/products')
      ]);
      
      setCategories(categoriesResponse.data || []);
      
      // Handle both paginated and non-paginated responses
      const productsData = productsResponse.data.products || productsResponse.data || [];
      setProducts(productsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load data');
      // Set empty arrays on error to prevent filter errors
      setCategories([]);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const getProductsByCategory = (categoryId: string) => {
    // Multiple defensive checks
    if (!products) {
      return [];
    }
    
    if (!Array.isArray(products)) {
      return [];
    }
    
    try {
      const filtered = products.filter(product => product.categoryId === categoryId);
      return filtered.slice(0, 8); // Limit to 8 products for better UX
    } catch (error) {
      console.error('Error filtering products:', error);
      return [];
    }
  };

  const handleCategoryPress = (category: Category) => {
    (navigation as any).navigate('CategoryProducts', {
      categoryId: category.id,
      categoryName: category.name,
      categoryNameLocal: category.nameLocal,
    });
  };

  const handleProductPress = (product: Product) => {
    onProductPress({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.imageUrl
    });
  };

  const formatPrice = (price: number): string => {
    const validPrice = typeof price === 'number' && !isNaN(price) ? price : 0;
    return `৳${validPrice.toLocaleString()}`;
  };

  const renderProductItem = (product: Product) => (
    <TouchableOpacity
      key={product.id}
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
      </View>
      <View style={styles.productInfo}>
        <Text 
          style={[styles.productName, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {product.name || 'Product'}
        </Text>
        <Text style={[styles.productPrice, { color: colors.primary }]}>
          {formatPrice(product.price || 0)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderCategorySection = (category: Category) => {
    const categoryProducts = getProductsByCategory(category.id);
    
    if (categoryProducts.length === 0) {
      return null;
    }

    return (
      <View key={category.id} style={styles.categorySection}>
        {/* Category Header */}
        <View style={styles.categoryHeader}>
          <Text style={[styles.categoryName, { color: colors.foreground }]}>
            {language === 'bn' && category.nameLocal ? category.nameLocal : category.name}
          </Text>
          <TouchableOpacity
            style={[
              styles.seeMoreButton,
              { borderColor: colors.primary + '30' } // 30% opacity
            ]}
            onPress={() => handleCategoryPress(category)}
            activeOpacity={0.7}
          >
            <Text style={[styles.seeMoreText, { color: colors.primary }]}>
              {language === 'bn' ? 'আরো দেখুন' : 'See More'}
            </Text>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} style={styles.seeMoreIcon} />
          </TouchableOpacity>
        </View>

        {/* Products Horizontal Scroll with Infinite Scroll */}
        <FlatList
          data={categoryProducts.filter(product => 
            product && 
            typeof product === 'object' && 
            product.id && 
            product.name && 
            typeof product.name === 'string' &&
            product.name.trim().length > 0
          )}
          renderItem={({ item }) => renderProductItem(item)}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productsContainer}
          style={styles.productsScrollView}
          onEndReachedThreshold={0.5}
        />
      </View>
    );
  };

  const renderLoadingSkeleton = () => {
    return Array.from({ length: 3 }).map((_, categoryIndex) => (
      <Animated.View
        key={categoryIndex}
        style={[
          styles.categorySection,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Category Header Skeleton */}
        <View style={styles.categoryHeader}>
          <View style={[styles.skeletonCategoryTitle, { backgroundColor: colors.secondary }]} />
          <View style={[styles.skeletonSeeMore, { backgroundColor: colors.secondary }]} />
        </View>

        {/* Products Skeleton */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productsContainer}
          style={styles.productsScrollView}
        >
          {Array.from({ length: 4 }).map((_, productIndex) => (
            <View
              key={productIndex}
              style={[styles.productItem, { backgroundColor: colors.card }]}
            >
              <View style={[styles.skeletonProductImage, { backgroundColor: colors.secondary }]} />
              <View style={styles.productInfo}>
                <View style={[styles.skeletonProductTitle, { backgroundColor: colors.secondary }]} />
                <View style={[styles.skeletonProductPrice, { backgroundColor: colors.secondary }]} />
              </View>
            </View>
          ))}
        </ScrollView>
      </Animated.View>
    ));
  };

  const renderSkeletonOnly = () => {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonContainer}>
          {renderLoadingSkeleton()}
        </View>
      </View>
    );
  };

  if (loading) {
    return renderSkeletonOnly();
  }

  // Don't render anything if we don't have data yet
  if (!categories || !Array.isArray(categories) || !products || !Array.isArray(products)) {
    return renderSkeletonOnly();
  }

  return (
    <View style={styles.container}>
      {categories.map(renderCategorySection)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 15,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 10,
  },
  categoryHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    marginRight: 12,
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryHeaderText: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  seeMoreText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  seeMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 15,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  seeMoreIcon: {
    marginLeft: 2,
  },
  categoryDescription: {
    fontSize: 14,
  },
  productsScrollView: {
    paddingLeft: 10,
  },
  productsContainer: {
    paddingRight: 10,
  },
  productItem: {
    width: 110,
    marginRight: 10,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  productImageContainer: {
    height: 70,
    width: '100%',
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
  productInfo: {
    padding: 6,
  },
  productName: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 3,
    lineHeight: 14,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  // Beautiful loading styles
  loadingIconContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  loadingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
  },
  skeletonContainer: {
    flex: 1,
  },
  // Skeleton styles
  skeletonCategoryIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 12,
  },
  skeletonCategoryTitle: {
    height: 16,
    borderRadius: 8,
    width: '40%',
  },
  skeletonSeeMore: {
    height: 14,
    borderRadius: 7,
    width: '20%',
  },
  skeletonCategorySubtitle: {
    height: 10,
    borderRadius: 5,
    width: '50%',
  },
  skeletonArrow: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  skeletonProductImage: {
    width: '100%',
    height: 70,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  skeletonProductTitle: {
    height: 9,
    borderRadius: 4,
    marginBottom: 5,
    width: '80%',
  },
  skeletonProductPrice: {
    height: 11,
    borderRadius: 5,
    width: '60%',
  },
});

export default CategoryWithProducts;

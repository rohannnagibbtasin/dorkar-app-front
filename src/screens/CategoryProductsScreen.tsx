import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  FlatList,
  Image,
  ActivityIndicator,
  Animated,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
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

const { width } = Dimensions.get('window');
const itemWidth = (width - 45) / 2; // 45 = padding (15*2) + gap (15)

interface CategoryProductsScreenProps {
  route: {
    params: {
      categoryId: string;
      categoryName: string;
      categoryNameLocal?: string;
    };
  };
}

const CategoryProductsScreen = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  
  const { categoryId, categoryName, categoryNameLocal } = route.params as any;
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMoreProducts, setHasMoreProducts] = useState(true);
  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  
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
    
    fetchProducts(1, true);
  }, [categoryId]);

  const fetchProducts = async (pageNumber: number = 1, isInitial: boolean = false) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await api.get(`/products?categoryId=${categoryId}&page=${pageNumber}&limit=12`);
      
      // Handle both paginated and non-paginated responses
      const newProducts = response.data.products || response.data;
      const pagination = response.data.pagination;
      const total = pagination?.total || newProducts.length;
      
      if (pageNumber === 1) {
        setProducts(newProducts);
      } else {
        setProducts(prev => [...prev, ...newProducts]);
      }
      
      setTotalProducts(total);
      
      // Update pagination state
      if (pagination) {
        setHasMoreProducts(pagination.hasNextPage);
        setPage(pagination.page);
      } else {
        // Fallback for non-paginated response
        setHasMoreProducts(newProducts.length === 12);
        setPage(pageNumber);
      }
      
    } catch (error) {
      console.error('Error fetching products:', error);
      Alert.alert('Error', 'Failed to load products');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMoreProducts && products.length > 0) {
      fetchProducts(page + 1, false);
    }
  }, [loadingMore, hasMoreProducts, page, products.length]);

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    setHasMoreProducts(true);
    fetchProducts(1, false);
  };

  const handleProductPress = (product: Product) => {
    (navigation as any).navigate('Product', {
      productId: product.id,
      productName: product.name,
      productPrice: product.price,
      productImage: product.imageUrl,
    });
  };

  const formatPrice = (price: number): string => {
    return `৳${price.toLocaleString()}`;
  };

  const renderProductItem = ({ item: product }: { item: Product }) => (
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
      </View>
      <View style={styles.productInfo}>
        <Text 
          style={[styles.productName, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {product.name}
        </Text>
        <Text style={[styles.productPrice, { color: colors.primary }]}>
          {formatPrice(product.price)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderLoadingSkeletons = () => {
    return Array.from({ length: 6 }).map((_, index) => (
      <Animated.View
        key={index}
        style={[
          styles.skeletonItem,
          { backgroundColor: colors.card },
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={[styles.skeletonImage, { backgroundColor: colors.secondary }]} />
        <View style={styles.skeletonContent}>
          <View style={[styles.skeletonTitle, { backgroundColor: colors.secondary }]} />
          <View style={[styles.skeletonPrice, { backgroundColor: colors.secondary }]} />
        </View>
      </Animated.View>
    ));
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.loadingMore}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.loadingMoreText, { color: colors.mutedForeground }]}>
          {language === 'bn' ? 'আরো পণ্য লোড হচ্ছে...' : 'Loading more products...'}
        </Text>
      </View>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="basket-outline" size={64} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        {language === 'bn' ? 'কোন পণ্য পাওয়া যায়নি' : 'No Products Found'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
        {language === 'bn' ? 'এই বিভাগে এখনো কোন পণ্য নেই' : 'This category doesn\'t have any products yet'}
      </Text>
    </View>
  );

  const renderBeautifulLoading = () => (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
          {language === 'bn' && categoryNameLocal ? categoryNameLocal : categoryName}
        </Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.loadingMainContainer}>
        <Animated.View
          style={[
            styles.loadingIconContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={[styles.loadingIconCircle, { backgroundColor: colors.primary }]}>
            <ActivityIndicator size="large" color={colors.primaryForeground} />
          </View>
          <Text style={[styles.loadingTitle, { color: colors.foreground }]}>
            {language === 'bn' ? 'পণ্য লোড হচ্ছে...' : 'Loading Products...'}
          </Text>
          <Text style={[styles.loadingSubtitle, { color: colors.mutedForeground }]}>
            {language === 'bn' ? 'অনুগ্রহ করে অপেক্ষা করুন' : 'Please wait a moment'}
          </Text>
        </Animated.View>
        
        <FlatList
          data={Array.from({ length: 6 })}
          renderItem={({ index }) => (
            <Animated.View
              key={index}
              style={[
                styles.skeletonItem,
                { backgroundColor: colors.card },
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <View style={[styles.skeletonImage, { backgroundColor: colors.secondary }]} />
              <View style={styles.skeletonContent}>
                <View style={[styles.skeletonTitle, { backgroundColor: colors.secondary }]} />
                <View style={[styles.skeletonPrice, { backgroundColor: colors.secondary }]} />
              </View>
            </Animated.View>
          )}
          keyExtractor={(_, index) => index.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.skeletonList}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );

  if (loading) {
    return renderBeautifulLoading();
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
            {language === 'bn' && categoryNameLocal ? categoryNameLocal : categoryName}
          </Text>
          {totalProducts > 0 && (
            <Text style={[styles.productCount, { color: colors.mutedForeground }]}>
              {totalProducts} {language === 'bn' ? 'টি পণ্য' : 'products'}
            </Text>
          )}
        </View>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.productsList}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={100}
        initialNumToRender={6}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  backButton: {
    padding: 5,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  productCount: {
    fontSize: 12,
    marginTop: 2,
  },
  placeholder: {
    width: 34, // Same width as back button to center title
  },
  productsList: {
    padding: 15,
    paddingBottom: 30,
  },
  row: {
    justifyContent: 'space-between',
  },
  productItem: {
    width: itemWidth,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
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
    width: '100%',
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 8,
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
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  loadingMore: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    width: '100%',
    marginTop: 10,
  },
  loadingMoreText: {
    marginLeft: 10,
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  // Beautiful loading styles
  loadingMainContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  loadingIconContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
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
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
  },
  skeletonList: {
    paddingBottom: 20,
    paddingHorizontal: 15,
  },
  skeletonItem: {
    width: itemWidth,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  skeletonImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  skeletonContent: {
    flex: 1,
  },
  skeletonTitle: {
    height: 14,
    borderRadius: 7,
    marginBottom: 6,
    width: '90%',
  },
  skeletonPrice: {
    height: 14,
    borderRadius: 7,
    width: '50%',
  },
});

export default CategoryProductsScreen;

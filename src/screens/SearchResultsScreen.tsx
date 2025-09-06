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
  TextInput,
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

interface SearchResultsScreenProps {
  route: {
    params: {
      initialQuery?: string;
    };
  };
}

const { width } = Dimensions.get('window');
const itemWidth = (width - 45) / 2; // 45 = padding (15*2) + gap (15)

const SearchResultsScreen = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  
  const { initialQuery } = route.params as any || {};
  
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [products, setProducts] = useState<Product[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Animation values
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    if (initialQuery) {
      handleSearch();
    }
  }, [initialQuery]);

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      Alert.alert('Error', 'Please enter a search term');
      return;
    }

    try {
      setLoading(true);
      setHasSearched(true);
      
      // Start loading animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Search for products
      const searchResponse = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
      const searchResults = searchResponse.data.products || searchResponse.data || [];
      
      setProducts(searchResults);

      // Get related products if search results are found
      if (searchResults.length > 0) {
        const relatedResponse = await api.get(`/products?limit=6`);
        const allProducts = relatedResponse.data.products || relatedResponse.data || [];
        // Filter out products that are already in search results
        const related = allProducts.filter((product: Product) => 
          !searchResults.some((searchProduct: Product) => searchProduct.id === product.id)
        ).slice(0, 6);
        setRelatedProducts(related);
      } else {
        // If no search results, show some popular products as suggestions
        const suggestionsResponse = await api.get(`/products?limit=8`);
        const suggestions = suggestionsResponse.data.products || suggestionsResponse.data || [];
        setRelatedProducts(suggestions);
      }

    } catch (error) {
      console.error('Error searching products:', error);
      Alert.alert('Error', 'Failed to search products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = () => {
    searchProducts(searchQuery);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    if (searchQuery.trim()) {
      searchProducts(searchQuery);
    } else {
      setRefreshing(false);
    }
  };

  const handleProductPress = (product: Product) => {
    (navigation as any).navigate('Product', {
      productId: product.id,
      productName: product.name,
    });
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

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search-outline" size={64} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        {language === 'bn' ? 'কোন পণ্য পাওয়া যায়নি' : 'No products found'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
        {language === 'bn' 
          ? 'অন্য কিছু খুঁজে দেখুন বা নিচের পণ্যগুলো দেখুন' 
          : 'Try searching for something else or check out the products below'}
      </Text>
    </View>
  );

  const renderSearchPrompt = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search" size={64} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        {language === 'bn' ? 'পণ্য খুঁজুন' : 'Search for Products'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
        {language === 'bn' 
          ? 'উপরের সার্চ বারে টাইপ করুন এবং সার্চ বাটনে চাপুন' 
          : 'Type in the search bar above and press the search button'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header with Search */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <View style={[styles.searchInputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.mutedForeground} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.foreground }]}
              placeholder={language === 'bn' ? 'পণ্য খুঁজুন...' : 'Search products...'}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          
          <TouchableOpacity 
            style={[styles.searchButton, { backgroundColor: colors.primary }]} 
            onPress={handleSearch}
          >
            <Ionicons name="search-outline" size={24} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Animated.View
            style={[
              styles.loadingContent,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.foreground }]}>
              {language === 'bn' ? 'খুঁজছি...' : 'Searching...'}
            </Text>
          </Animated.View>
        </View>
      ) : (
        <FlatList
          data={[
            ...(hasSearched ? [] : [{ type: 'prompt' }]),
            ...(hasSearched && products.length === 0 ? [{ type: 'empty' }] : []),
            ...(products.length > 0 ? [{ type: 'results' }] : []),
            ...(relatedProducts.length > 0 ? [{ type: 'related' }] : []),
          ]}
          renderItem={({ item }) => {
            if (item.type === 'prompt') {
              return renderSearchPrompt();
            } else if (item.type === 'empty') {
              return renderEmptyState();
            } else if (item.type === 'results') {
              return (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                    {language === 'bn' ? 'সার্চ ফলাফল' : 'Search Results'} ({products.length})
                  </Text>
                  <FlatList
                    data={products}
                    renderItem={renderProductItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                    scrollEnabled={false}
                  />
                </View>
              );
            } else if (item.type === 'related') {
              return (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                    {products.length > 0 
                      ? (language === 'bn' ? 'আরও পণ্য' : 'More Products')
                      : (language === 'bn' ? 'জনপ্রিয় পণ্য' : 'Popular Products')
                    }
                  </Text>
                  <FlatList
                    data={relatedProducts}
                    renderItem={renderProductItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                    scrollEnabled={false}
                  />
                </View>
              );
            }
            return null;
          }}
          keyExtractor={(item, index) => `${item.type}-${index}`}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        />
      )}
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
    paddingHorizontal: 15,
    paddingVertical: 10,
    gap: 10,
  },
  backButton: {
    padding: 5,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 4,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  searchButton: {
    padding: 10,
    borderRadius: 25,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '500',
  },
  scrollContent: {
    padding: 15,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
  },
  row: {
    justifyContent: 'space-between',
  },
  productItem: {
    width: itemWidth,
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
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default SearchResultsScreen;

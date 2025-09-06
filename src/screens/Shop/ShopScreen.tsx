import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import apiClient from '../../api/client';
import ProductGrid from '../../components/ProductGrid';

interface Shop {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  address?: string;
  phone?: string;
  category?: {
    id: string;
    name: string;
    nameLocal?: string;
    icon?: string;
  };
  seller?: {
    id: string;
    name: string;
  };
}

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  category?: {
    id: string;
    name: string;
  };
  seller?: {
    id: string;
    name: string;
    shopName?: string;
    logo?: string;
  };
  rating?: number;
  reviewCount?: number;
}

interface RouteParams {
  shopId: string;
  shopName?: string;
}

const { width } = Dimensions.get('window');

const ShopScreen = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const route = useRoute();
  const { shopId, shopName } = route.params as RouteParams;
  
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);

  const styles = createStyles(colors);

  useEffect(() => {
    fetchShopDetails();
    fetchShopProducts();
  }, [shopId]);

  const fetchShopDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/shops/${shopId}`);
      setShop(response.data);
    } catch (error) {
      console.error('Error fetching shop details:', error);
      // Create a fallback shop object with the provided shopName
      setShop({
        id: shopId,
        name: shopName || 'Unknown Shop',
        description: 'Shop details unavailable'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchShopProducts = async () => {
    try {
      setProductsLoading(true);
      // Try to fetch products from the shop-specific endpoint first
      let response;
      try {
        response = await apiClient.get(`/shops/${shopId}/products`);
        setProducts(response.data.products || []);
      } catch (shopError) {
        // Fallback: fetch products by filtering the main products endpoint
        console.log('Shop products endpoint failed, using fallback:', shopError);
        response = await apiClient.get(`/products?shopId=${shopId}`);
        setProducts(response.data.products || []);
      }
    } catch (error) {
      console.error('Error fetching shop products:', error);
      setProducts([]); // Set empty array on error
    } finally {
      setProductsLoading(false);
    }
  };

  const handleContactShop = () => {
    // TODO: Implement contact functionality
    console.log('Contact shop:', shop?.phone);
  };

  const handleFollowShop = () => {
    // TODO: Implement follow functionality
    console.log('Follow shop:', shopId);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        style={[styles.backButton, { backgroundColor: colors.card }]}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="chevron-back" size={24} color={colors.foreground} />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
        {shop?.name || shopName || 'Shop'}
      </Text>
      <TouchableOpacity 
        style={[styles.headerButton, { backgroundColor: colors.card }]}
        onPress={handleFollowShop}
      >
        <Ionicons name="heart-outline" size={24} color={colors.foreground} />
      </TouchableOpacity>
    </View>
  );

  const renderShopInfo = () => (
    <View style={[styles.shopInfoSection, { backgroundColor: colors.card }]}>
      <View style={styles.shopHeader}>
        <View style={styles.shopImageContainer}>
          {shop?.logo ? (
            <Image 
              source={{ uri: shop.logo }} 
              style={styles.shopImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.shopImagePlaceholder, { backgroundColor: colors.primary }]}>
              <Ionicons name="storefront" size={32} color={colors.background} />
            </View>
          )}
        </View>
        <View style={styles.shopDetails}>
          <Text style={[styles.shopName, { color: colors.foreground }]}>
            {shop?.name || shopName || 'Shop Name'}
          </Text>
          {shop?.category && (
            <View style={styles.categoryContainer}>
              <Text style={[styles.categoryText, { color: colors.primary }]}>
                {shop.category.icon} {shop.category.name}
              </Text>
            </View>
          )}
          {shop?.description && (
            <Text style={[styles.shopDescription, { color: colors.mutedForeground }]} numberOfLines={2}>
              {shop.description}
            </Text>
          )}
        </View>
      </View>

      {/* Shop Stats */}
      <View style={styles.shopStats}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.foreground }]}>
            {products.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Products
          </Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.foreground }]}>
            4.8
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Rating
          </Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.foreground }]}>
            2.5k
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Followers
          </Text>
        </View>
      </View>

      {/* Contact Info */}
      {(shop?.address || shop?.phone) && (
        <View style={styles.contactInfo}>
          {shop.address && (
            <View style={styles.contactItem}>
              <Ionicons name="location-outline" size={16} color={colors.mutedForeground} />
              <Text style={[styles.contactText, { color: colors.mutedForeground }]} numberOfLines={1}>
                {shop.address}
              </Text>
            </View>
          )}
          {shop.phone && (
            <TouchableOpacity 
              style={styles.contactItem}
              onPress={handleContactShop}
            >
              <Ionicons name="call-outline" size={16} color={colors.primary} />
              <Text style={[styles.contactText, { color: colors.primary }]}>
                {shop.phone}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.followButton, { backgroundColor: colors.primary }]}
          onPress={handleFollowShop}
        >
          <Ionicons name="heart-outline" size={20} color={colors.primaryForeground} />
          <Text style={[styles.followButtonText, { color: colors.primaryForeground }]}>
            Follow
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.contactButton, { borderColor: colors.border }]}
          onPress={handleContactShop}
        >
          <Ionicons name="chatbubble-outline" size={20} color={colors.foreground} />
          <Text style={[styles.contactButtonText, { color: colors.foreground }]}>
            Contact
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProducts = () => (
    <View style={styles.productsSection}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Products ({products.length})
      </Text>
      <ProductGrid 
        products={products.map(product => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.imageUrl
        }))} 
        onProductPress={(product) => (navigation as any).navigate('Product', { productId: product.id })}
      />
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Loading shop details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {renderShopInfo()}
        {renderProducts()}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shopInfoSection: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shopHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  shopImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 16,
  },
  shopImage: {
    width: '100%',
    height: '100%',
  },
  shopImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shopDetails: {
    flex: 1,
  },
  shopName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  categoryContainer: {
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  shopDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  shopStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  contactInfo: {
    marginBottom: 20,
    gap: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  followButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  followButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  productsSection: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ShopScreen;

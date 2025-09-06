import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  SafeAreaView,
  Alert,
  Share,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { VideoView, useVideoPlayer } from 'expo-video';
import apiClient from '../../api/client';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCart } from '../../contexts/CartContext';
import { StarRating } from '../../components/StarRating';
import { ProductReviews } from '../../components/ProductReviews';
import CustomAlert from '../../components/CustomAlert';
import RecommendedProducts from '../../components/RecommendedProducts';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string; // For videos
}

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string; // Keep for backward compatibility
  images?: string[]; // Array of image URLs
  imageUrls?: string[]; // Alternative field name for image URLs
  media?: MediaItem[]; // New media array
  shopId?: string; // Add shopId field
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
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
  originalPrice?: number;
  discount?: number;
}

interface RouteParams {
  productId: string;
}

const { width, height } = Dimensions.get('window');
const IMAGE_HEIGHT = height * 0.4;

// Video Item Component
const VideoItem: React.FC<{ item: MediaItem; style: any }> = ({ item, style }) => {
  const player = useVideoPlayer(item.url, (player) => {
    player.loop = false;
    player.muted = true; // Start muted
  });

  const handleVideoPress = () => {
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  return (
    <TouchableOpacity style={style} onPress={handleVideoPress} activeOpacity={1}>
      <VideoView
        style={{ width: '100%', height: '100%' }}
        player={player}
        allowsFullscreen={false}
        allowsPictureInPicture={false}
        contentFit="cover"
      />
    </TouchableOpacity>
  );
};

const ProductScreen = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart, isInCart, loading: cartLoading } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({
    visible: false,
    title: '',
    message: '',
    type: 'info'
  });
  const route = useRoute();
  const { productId } = route.params as RouteParams;
  
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const styles = createStyles(colors);

  // Get wishlist status for this product
  const isFavorite = isInWishlist(productId);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (product) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [product]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/products/${productId}`);
      const productData = response.data;
      
      // Use actual media from database if available
      setProduct(productData);
    } catch (error) {
      console.error('Error fetching product:', error);
      Alert.alert('Error', 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get media array
  const getMediaItems = (): MediaItem[] => {
    // First priority: if product has media array, use it (videos first, then images)
    if (product?.media && product.media.length > 0) {
      return product.media.sort((a, b) => {
        if (a.type === 'video' && b.type === 'image') return -1;
        if (a.type === 'image' && b.type === 'video') return 1;
        return 0;
      });
    }
    
    // Second priority: if no media array, check for image fields
    const images: MediaItem[] = [];
    
    // Check for multiple images in various possible fields
    if (product?.images && Array.isArray(product.images)) {
      // If there's an images array field
      product.images.forEach((imageUrl: string, index: number) => {
        if (imageUrl) {
          images.push({
            id: `img_${index + 1}`,
            type: 'image',
            url: imageUrl,
          });
        }
      });
    } else if (product?.imageUrls && Array.isArray(product.imageUrls)) {
      // If there's an imageUrls array field
      product.imageUrls.forEach((imageUrl: string, index: number) => {
        if (imageUrl) {
          images.push({
            id: `img_${index + 1}`,
            type: 'image',
            url: imageUrl,
          });
        }
      });
    }
    
    // Also check for single imageUrl field
    if (product?.imageUrl && !images.some(img => img.url === product.imageUrl)) {
      images.push({
        id: 'img_main',
        type: 'image',
        url: product.imageUrl,
      });
    }
    
    // If we found any images, return them
    if (images.length > 0) {
      return images;
    }
    
    // Final fallback: if no media at all, return empty array
    // The carousel will handle this case by showing a placeholder
    return [];
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    try {
      await addToCart(productId, product, quantity);
      setAlertConfig({
        visible: true,
        title: 'Added to Cart!',
        message: `${product.name} (${quantity}) has been added to your cart`,
        type: 'success'
      });
    } catch (error) {
      setAlertConfig({
        visible: true,
        title: 'Error',
        message: 'Failed to add item to cart. Please try again.',
        type: 'error'
      });
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    
    try {
      // Navigate directly to checkout with single product
      (navigation as any).navigate('Checkout', {
        type: 'buyNow',
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          shopId: product.shopId,
          shopName: product.seller?.shopName || product.seller?.name
        },
        quantity: quantity
      });
    } catch (error) {
      setAlertConfig({
        visible: true,
        title: 'Error',
        message: 'Failed to proceed to checkout. Please try again.',
        type: 'error'
      });
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this amazing product: ${product?.name} - $${product?.price}`,
        title: product?.name || 'Product',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const toggleFavorite = async () => {
    try {
      await toggleWishlist(productId);
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      Alert.alert('Error', 'Failed to update wishlist');
    }
  };

  const handleShopPress = () => {
    if (product?.shopId) {
      (navigation as any).navigate('Shop', { 
        shopId: product.shopId,
        shopName: product.seller?.shopName || product.seller?.name 
      });
    }
  };

  const updateQuantity = (increment: boolean) => {
    if (increment) {
      setQuantity(prev => prev + 1);
    } else if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT - 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT - 120, IMAGE_HEIGHT - 100],
    outputRange: [0.8, 0.95, 1],
    extrapolate: 'clamp',
  });

  const floatingButtonsOpacity = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT - 150, IMAGE_HEIGHT - 100],
    outputRange: [1, 0.7, 0],
    extrapolate: 'clamp',
  });

  const floatingButtonsScale = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT - 150, IMAGE_HEIGHT - 100],
    outputRange: [1, 0.95, 0.8],
    extrapolate: 'clamp',
  });

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, IMAGE_HEIGHT],
    outputRange: [0, -IMAGE_HEIGHT / 2],
    extrapolate: 'clamp',
  });

  const renderHeader = () => (
    <Animated.View style={[
      styles.header, 
      { 
        backgroundColor: colors.background, 
        opacity: headerOpacity, 
        paddingTop: insets.top,
        transform: [{ scale: headerScale }]
      }
    ]}>
      <TouchableOpacity 
        style={[styles.headerButton, { backgroundColor: colors.card }]}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="chevron-back" size={24} color={colors.foreground} />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
        {product?.name}
      </Text>
      <TouchableOpacity 
        style={[styles.headerButton, { backgroundColor: colors.card }]}
        onPress={handleShare}
      >
        <Ionicons name="share-outline" size={24} color={colors.foreground} />
      </TouchableOpacity>
    </Animated.View>
  );

  const renderMediaItem = ({ item, index }: { item: MediaItem; index: number }) => {
    if (item.type === 'video') {
      return (
        <VideoItem item={item} style={styles.mediaItem} />
      );
    }

    return (
      <View style={styles.mediaItem}>
        <Image
          source={{ uri: item.url }}
          style={styles.productImage}
          resizeMode="cover"
        />
      </View>
    );
  };

  const renderImageSection = () => {
    const mediaItems = getMediaItems();
    
    // Handle case when no images are available
    if (mediaItems.length === 0) {
      return (
        <View style={styles.imageContainer}>
          <View style={[styles.imageWrapper, styles.placeholderImageWrapper]}>
            <View style={styles.placeholderContainer}>
              <Ionicons name="image-outline" size={80} color={colors.mutedForeground} />
              <Text style={styles.placeholderText}>No Image Available</Text>
            </View>
          </View>
        </View>
      );
    }
    
    return (
      <View style={styles.imageContainer}>
        <Animated.View style={[
          styles.imageWrapper,
          { transform: [{ translateY: imageTranslateY }] }
        ]}>
          <FlatList
            data={mediaItems}
            renderItem={renderMediaItem}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / width);
              setCurrentMediaIndex(index);
            }}
            style={styles.mediaGallery}
          />
          
          {/* Media Indicators */}
          {mediaItems.length > 1 && (
            <View style={styles.mediaIndicators}>
              {mediaItems.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    {
                      backgroundColor: index === currentMediaIndex 
                        ? colors.primary 
                        : 'rgba(255,255,255,0.5)'
                    }
                  ]}
                />
              ))}
            </View>
          )}

          {/* Media Counter */}
          <View style={styles.mediaCounter}>
            <Text style={styles.mediaCounterText}>
              {currentMediaIndex + 1} / {mediaItems.length}
            </Text>
          </View>

          <View style={styles.imageOverlay}>
            <View style={styles.topButtons}>
              <Animated.View style={{ 
                opacity: floatingButtonsOpacity,
                transform: [{ scale: floatingButtonsScale }]
              }}>
                <TouchableOpacity 
                  style={[styles.floatingButton, { backgroundColor: colors.card }]}
                  onPress={() => navigation.goBack()}
                >
                  <Ionicons name="chevron-back" size={24} color={colors.foreground} />
                </TouchableOpacity>
              </Animated.View>
            </View>
            <View style={styles.bottomButtons}>
              <Animated.View style={[
                styles.imageActions, 
                { 
                  opacity: floatingButtonsOpacity,
                  transform: [{ scale: floatingButtonsScale }]
                }
              ]}>
                <TouchableOpacity 
                  style={[styles.floatingButton, { backgroundColor: colors.card }]}
                  onPress={handleShare}
                >
                  <Ionicons name="share-outline" size={24} color={colors.foreground} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.floatingButton, { backgroundColor: colors.card }]}
                  onPress={toggleFavorite}
                >
                  <Ionicons 
                    name={isFavorite ? "heart" : "heart-outline"} 
                    size={24} 
                    color={isFavorite ? "#ff4757" : colors.foreground} 
                  />
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
        </Animated.View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Animated.View style={[styles.loadingSkeleton, { backgroundColor: colors.card }]} />
          <View style={styles.loadingContent}>
            <Animated.View style={[styles.loadingText, { backgroundColor: colors.card }]} />
            <Animated.View style={[styles.loadingText, { backgroundColor: colors.card, width: '60%' }]} />
            <Animated.View style={[styles.loadingText, { backgroundColor: colors.card, width: '80%' }]} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.foreground }]}>Product not found</Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.retryButtonText, { color: colors.primaryForeground }]}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      
      <Animated.ScrollView
        style={styles.scrollView}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {renderImageSection()}
        
        <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
          {/* Product Info Section */}
          <View style={[styles.productInfo, { backgroundColor: colors.background }]}>
            {/* Product Category */}
            {product.category && (
              <Text style={[styles.category, { color: colors.primary }]}>
                {product.category.name}
              </Text>
            )}
            
            {/* Product Name */}
            <Text style={[styles.productName, { color: colors.foreground }]}>
              {product.name}
            </Text>
            
            {/* Rating and Reviews */}
            <View style={styles.ratingContainer}>
              <StarRating rating={product.rating || 4.5} size={20} />
              <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
                ({product.reviewCount || 0} reviews)
              </Text>
            </View>
            
            {/* Price Section */}
            <View style={styles.priceContainer}>
              <Text style={[styles.price, { color: colors.foreground }]}>
                ${product.price}
              </Text>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>
                    ${product.originalPrice}
                  </Text>
                  <View style={[styles.discountBadge, { backgroundColor: colors.destructive }]}>
                    <Text style={[styles.discountText, { color: colors.destructiveForeground }]}>
                      -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                    </Text>
                  </View>
                </>
              )}
            </View>
            
            {/* Stock Status */}
            <View style={styles.stockContainer}>
              <Ionicons 
                name={product.inStock !== false ? "checkmark-circle" : "close-circle"} 
                size={20} 
                color={product.inStock !== false ? "#27ae60" : "#e74c3c"} 
              />
              <Text style={[
                styles.stockText, 
                { color: product.inStock !== false ? "#27ae60" : "#e74c3c" }
              ]}>
                {product.inStock !== false ? "In Stock" : "Out of Stock"}
              </Text>
            </View>
          </View>

          {/* Quantity and Actions Section */}
          <View style={[styles.actionsSection, { backgroundColor: colors.card }]}>
            <View style={styles.quantityContainer}>
              <Text style={[styles.quantityLabel, { color: colors.foreground }]}>Quantity:</Text>
              <View style={styles.quantityControls}>
                <TouchableOpacity 
                  style={[styles.quantityButton, { borderColor: colors.border }]}
                  onPress={() => updateQuantity(false)}
                  disabled={quantity <= 1}
                >
                  <Ionicons 
                    name="remove" 
                    size={20} 
                    color={quantity <= 1 ? colors.mutedForeground : colors.foreground} 
                  />
                </TouchableOpacity>
                <Text style={[styles.quantityText, { color: colors.foreground }]}>{quantity}</Text>
                <TouchableOpacity 
                  style={[styles.quantityButton, { borderColor: colors.border }]}
                  onPress={() => updateQuantity(true)}
                >
                  <Ionicons name="add" size={20} color={colors.foreground} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Shop/Seller Info */}
          <View style={[styles.shopSection, { backgroundColor: colors.card }]}>
            <TouchableOpacity 
              style={styles.shopInfo}
              onPress={handleShopPress}
              activeOpacity={0.7}
            >
              <View style={styles.shopImageContainer}>
                {product.seller?.logo ? (
                  <Image 
                    source={{ uri: product.seller.logo }} 
                    style={[styles.shopImage, { backgroundColor: colors.muted }]}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.shopImagePlaceholder, { backgroundColor: colors.primary }]}>
                    <Ionicons name="storefront" size={18} color={colors.background} />
                  </View>
                )}
              </View>
              <View style={styles.shopDetails}>
                <Text style={[styles.shopLabel, { color: colors.mutedForeground }]}>Sold by</Text>
                <Text style={[styles.shopName, { color: colors.foreground }]} numberOfLines={1}>
                  {product.seller?.shopName || product.seller?.name || 'Shop Name'}
                </Text>
                {product.seller?.sellerName && product.seller.sellerName !== product.seller.shopName && (
                  <Text style={[styles.sellerNameSubtext, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {product.seller.sellerName}
                  </Text>
                )}
              </View>
              <View style={styles.shopArrow}>
                <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[
                styles.addToCartButton, 
                { 
                  backgroundColor: cartLoading ? colors.mutedForeground : colors.secondary,
                  opacity: cartLoading ? 0.7 : 1 
                }
              ]}
              onPress={handleAddToCart}
              disabled={cartLoading || (product?.inStock === false)}
            >
              <Ionicons 
                name={isInCart(productId) ? "checkmark-circle" : "cart-outline"} 
                size={24} 
                color={colors.secondaryForeground} 
              />
              <Text style={[styles.addToCartText, { color: colors.secondaryForeground }]}>
                {cartLoading ? 'Adding...' : isInCart(productId) ? 'In Cart' : 'Add to Cart'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.buyNowButton, 
                { 
                  backgroundColor: cartLoading ? colors.mutedForeground : colors.primary,
                  opacity: cartLoading ? 0.7 : 1 
                }
              ]}
              onPress={handleBuyNow}
              disabled={cartLoading || (product?.inStock === false)}
            >
              <Text style={[styles.buyNowText, { color: colors.primaryForeground }]}>
                {cartLoading ? 'Processing...' : 'Buy Now'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Description Section */}
          <View style={[styles.descriptionSection, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Description</Text>
            <Text 
              style={[styles.description, { color: colors.mutedForeground }]}
              numberOfLines={showFullDescription ? undefined : 3}
            >
              {product.description || 'No description available for this product.'}
            </Text>
            {product.description && product.description.length > 150 && (
              <TouchableOpacity onPress={() => setShowFullDescription(!showFullDescription)}>
                <Text style={[styles.showMoreText, { color: colors.primary }]}>
                  {showFullDescription ? 'Show Less' : 'Show More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Reviews Section */}
          <View style={[styles.reviewsSection, { backgroundColor: colors.card }]}>
            <View style={styles.reviewsHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Reviews</Text>
              <TouchableOpacity>
                <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
              </TouchableOpacity>
            </View>
            <ProductReviews 
              productId={productId} 
              productName={product.name} 
              nested={true}
              maxItems={3}
            />
          </View>

          {/* Recommended Products Section */}
          <View style={[styles.recommendedSection, { backgroundColor: colors.background }]}>
            <RecommendedProducts 
              productId={productId}
              onProductPress={(recommendedProduct) => {
                // Navigate to the recommended product
                (navigation as any).navigate('Product', { productId: recommendedProduct.id });
              }}
            />
          </View>

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </Animated.View>
      </Animated.ScrollView>
      
      {/* Custom Alert */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
      />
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  imageContainer: {
    height: IMAGE_HEIGHT,
    position: 'relative',
  },
  imageWrapper: {
    flex: 1,
  },
  placeholderImageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.muted,
    borderRadius: 12,
    padding: 40,
  },
  placeholderText: {
    fontSize: 16,
    color: colors.mutedForeground,
    marginTop: 12,
    fontWeight: '500',
  },
  productImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
  },
  mediaItem: {
    width: width,
    height: IMAGE_HEIGHT,
    position: 'relative',
  },
  mediaGallery: {
    flex: 1,
  },
  mediaIndicators: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  mediaCounter: {
    position: 'absolute',
    top: 70,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  mediaCounterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 10,
  },
  topButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  floatingButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 0,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  imageActions: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    gap: 5,
  },
  contentContainer: {
    flex: 1,
    marginTop: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  productInfo: {
    padding: 12,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  productName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 24,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '500',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 18,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  discountText: {
    fontSize: 12,
    fontWeight: '600',
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockText: {
    fontSize: 16,
    fontWeight: '600',
  },
  actionsSection: {
    padding: 12,
    marginTop: 0,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    gap: 8,
  },
  addToCartText: {
    fontSize: 14,
    fontWeight: '600',
  },
  buyNowButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 16,
  },
  buyNowText: {
    fontSize: 14,
    fontWeight: '700',
  },
  descriptionSection: {
    padding: 12,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  reviewsSection: {
    padding: 12,
    marginTop: 0,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  recommendedSection: {
    padding: 0,
    marginTop: 0,
  },
  loadingContainer: {
    flex: 1,
    padding: 20,
  },
  loadingSkeleton: {
    height: IMAGE_HEIGHT,
    borderRadius: 16,
    marginBottom: 20,
  },
  loadingContent: {
    gap: 12,
  },
  loadingText: {
    height: 20,
    borderRadius: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  shopSection: {
    padding: 14,
    marginTop: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  shopInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  shopImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
  },
  shopImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  shopImagePlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shopDetails: {
    flex: 1,
  },
  shopLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 1,
  },
  shopName: {
    fontSize: 14,
    fontWeight: '600',
  },
  sellerNameSubtext: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 1,
  },
  shopArrow: {
    padding: 4,
  },
});

export default ProductScreen;

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useWishlist, WishlistItem } from '../../contexts/WishlistContext';
import { StarRating } from '../../components/StarRating';
import CustomAlert from '../../components/CustomAlert';

const WishlistScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { translations } = useLanguage();
  const { wishlist, removeFromWishlist, isLoading, refreshWishlist, clearWishlist } = useWishlist();

  // Alert states
  const [showRemoveAlert, setShowRemoveAlert] = useState(false);
  const [showClearAlert, setShowClearAlert] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{ id: string; name: string } | null>(null);
  const [alertMessage, setAlertMessage] = useState({ title: '', message: '' });

  const styles = createStyles(colors);

  const navigateToProduct = (productId: string) => {
    // Navigate to AppTabs -> Home -> Product
    (navigation as any).navigate('AppTabs', {
      screen: 'Home',
      params: {
        screen: 'Product',
        params: { productId }
      }
    });
  };

  const handleRemoveItem = async (productId: string, productName: string) => {
    setSelectedItem({ id: productId, name: productName });
    setShowRemoveAlert(true);
  };

  const confirmRemoveItem = async () => {
    if (!selectedItem) return;
    
    setShowRemoveAlert(false);
    const success = await removeFromWishlist(selectedItem.id);
    if (success) {
      setAlertMessage({
        title: 'Removed Successfully',
        message: 'Item has been removed from your wishlist'
      });
      setShowSuccessAlert(true);
    } else {
      setAlertMessage({
        title: 'Error',
        message: 'Failed to remove item from wishlist'
      });
      setShowErrorAlert(true);
    }
    setSelectedItem(null);
  };

  const handleClearWishlist = () => {
    if (wishlist.length === 0) return;
    setShowClearAlert(true);
  };

  const confirmClearWishlist = async () => {
    setShowClearAlert(false);
    const success = await clearWishlist();
    if (success) {
      setAlertMessage({
        title: 'Cleared Successfully',
        message: 'All items have been removed from your wishlist'
      });
      setShowSuccessAlert(true);
    } else {
      setAlertMessage({
        title: 'Error',
        message: 'Failed to clear wishlist'
      });
      setShowErrorAlert(true);
    }
  };

  const addToCart = async (item: WishlistItem) => {
    try {
      // Add to cart API call here
      setAlertMessage({
        title: 'Added to Cart',
        message: `${item.product.name} has been added to your cart`
      });
      setShowSuccessAlert(true);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setAlertMessage({
        title: 'Error',
        message: 'Failed to add item to cart'
      });
      setShowErrorAlert(true);
    }
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const renderWishlistItem = ({ item }: { item: WishlistItem }) => (
    <TouchableOpacity 
      style={styles.itemCard}
      onPress={() => navigateToProduct(item.product.id)}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.product.imageUrl }} style={styles.productImage} />
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.product.id, item.product.name)}
        >
          <Ionicons name="heart" size={20} color="#FF4757" />
        </TouchableOpacity>
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
        
        <View style={styles.priceContainer}>
          <Text style={styles.currentPrice}>{formatPrice(item.product.price)}</Text>
        </View>

        {item.product.category && (
          <Text style={styles.categoryText}>{item.product.category.name}</Text>
        )}

        <Text style={styles.addedDate}>Added {formatDate(item.addedAt)}</Text>

        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={() => addToCart(item)}
        >
          <Ionicons name="cart-outline" size={16} color={colors.background} />
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="heart-outline" size={80} color={colors.mutedForeground} />
      <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
      <Text style={styles.emptySubtitle}>
        Add items you love to your wishlist and we'll save them for you
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => (navigation as any).navigate('AppTabs', { screen: 'Home' })}
      >
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wishlist</Text>
        <View style={styles.headerRight}>
          <Text style={styles.itemCount}>{wishlist.length} items</Text>
          {wishlist.length > 0 && (
            <TouchableOpacity onPress={handleClearWishlist}>
              <Ionicons name="trash-outline" size={20} color={colors.destructive} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {wishlist.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={wishlist}
          renderItem={renderWishlistItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          onRefresh={refreshWishlist}
          refreshing={isLoading}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.row}
        />
      )}

      {/* Custom Alerts */}
      <CustomAlert
        visible={showRemoveAlert}
        type="warning"
        title="Remove from Wishlist"
        message={selectedItem ? `Remove "${selectedItem.name}" from your wishlist?` : ''}
        onClose={() => setShowRemoveAlert(false)}
        onConfirm={confirmRemoveItem}
        confirmText="Remove"
        cancelText="Cancel"
        showCancel={true}
      />

      <CustomAlert
        visible={showClearAlert}
        type="warning"
        title="Clear Wishlist"
        message="Are you sure you want to remove all items from your wishlist?"
        onClose={() => setShowClearAlert(false)}
        onConfirm={confirmClearWishlist}
        confirmText="Clear All"
        cancelText="Cancel"
        showCancel={true}
      />

      <CustomAlert
        visible={showSuccessAlert}
        type="success"
        title={alertMessage.title}
        message={alertMessage.message}
        onClose={() => setShowSuccessAlert(false)}
        confirmText="OK"
      />

      <CustomAlert
        visible={showErrorAlert}
        type="error"
        title={alertMessage.title}
        message={alertMessage.message}
        onClose={() => setShowErrorAlert(false)}
        confirmText="OK"
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemCount: {
    fontSize: 12,
    color: colors.mutedForeground,
  },
  listContainer: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  itemCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    aspectRatio: 1,
  },
  productImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDetails: {
    padding: 12,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 6,
    lineHeight: 18,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  categoryText: {
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: 4,
  },
  addedDate: {
    fontSize: 10,
    color: colors.mutedForeground,
    marginBottom: 8,
  },
  addToCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  addToCartText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.background,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 20,
  },
  shopButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.background,
  },
});

export default WishlistScreen;

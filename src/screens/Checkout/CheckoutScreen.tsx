import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Image, 
  SafeAreaView,
  ActivityIndicator,
  FlatList 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import apiClient from '../../api/client';
import { useTheme } from '../../contexts/ThemeContext';
import { useCart } from '../../contexts/CartContext';
import CustomAlert from '../../components/CustomAlert';

interface CheckoutItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  shopName?: string;
}

interface Address {
  id: string;
  type: 'home' | 'work' | 'other';
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface RouteParams {
  type: 'cart' | 'buyNow';
  cartItems?: CheckoutItem[];
  product?: {
    id: string;
    name: string;
    price: number;
    imageUrl: string;
    shopId?: string;
    shopName?: string;
  };
  quantity?: number;
}

const CheckoutScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { clearCart } = useCart();
  const styles = createStyles(colors);
  
  const { type, cartItems, product, quantity } = route.params as RouteParams;
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('Cash on Delivery');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [total, setTotal] = useState(0);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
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

  const paymentMethods = [
    { id: 'cod', name: 'Cash on Delivery', icon: 'cash-outline' },
    { id: 'bkash', name: 'bKash', icon: 'card-outline' },
    { id: 'ssl', name: 'Credit/Debit Card', icon: 'card-outline' },
  ];

  const getAddressTypeIcon = (type: string) => {
    switch (type) {
      case 'home': return 'home';
      case 'work': return 'business';
      default: return 'location';
    }
  };

  const getAddressTypeLabel = (type: string) => {
    switch (type) {
      case 'home': return 'Home';
      case 'work': return 'Work';
      default: return 'Other';
    }
  };

  const formatAddress = (address: Address) => {
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.postalCode
    ].filter(Boolean);
    return parts.join(', ');
  };

  const handleAddressManagement = () => {
    console.log('📍 Navigating to ManageAddresses');
    (navigation as any).navigate('ManageAddresses');
  };

  const handlePlaceOrderPress = () => {
    // Validate that an address is selected
    if (!selectedAddress) {
      setAlertConfig({
        visible: true,
        title: 'Address Required',
        message: 'Please select a delivery address to continue.',
        type: 'error'
      });
      return;
    }

    // Show confirmation dialog
    setShowConfirmDialog(true);
  };

  const handleConfirmOrder = () => {
    setShowConfirmDialog(false);
    handlePlaceOrder();
  };

  const getOrderSummaryText = () => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const itemText = itemCount === 1 ? 'item' : 'items';
    
    return `Order Total: $${total.toFixed(2)} (${itemCount} ${itemText})

Delivery Address:
${selectedAddress?.name}
${selectedAddress ? formatAddress(selectedAddress) : ''}

Payment Method: ${selectedPaymentMethod}

Are you sure you want to place this order?`;
  };

  const handleCancelOrder = () => {
    setShowConfirmDialog(false);
  };

  useEffect(() => {
    // Load order items
    if (type === 'cart' && cartItems) {
      setItems(cartItems);
      const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      setTotal(totalAmount);
    } else if (type === 'buyNow' && product && quantity) {
      const buyNowItem: CheckoutItem = {
        id: `buyNow_${product.id}`,
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        imageUrl: product.imageUrl,
        shopName: product.shopName
      };
      setItems([buyNowItem]);
      setTotal(product.price * quantity);
    }

    // Load user addresses on initial load
    fetchAddresses();
  }, [type, cartItems, product, quantity]);

  // Reload addresses when screen comes into focus (after returning from ManageAddresses)
  useFocusEffect(
    React.useCallback(() => {
      console.log('🔄 CheckoutScreen focused - refreshing addresses');
      fetchAddresses();
    }, [])
  );

  const fetchAddresses = async () => {
    try {
      setAddressesLoading(true);
      const response = await apiClient.get('/users/addresses');
      if (response.data) {
        setAddresses(response.data);
        
        // Address selection logic:
        // 1. If no address was previously selected and we have addresses, select the default one
        // 2. If still no default, select the first address
        // 3. If the previously selected address still exists, keep it selected
        if (response.data.length > 0) {
          const defaultAddress = response.data.find((addr: Address) => addr.isDefault);
          const currentSelectedExists = selectedAddress && 
            response.data.find((addr: Address) => addr.id === selectedAddress.id);
          
          if (!selectedAddress) {
            // No address selected yet, select default or first
            setSelectedAddress(defaultAddress || response.data[0]);
          } else if (!currentSelectedExists) {
            // Previously selected address no longer exists, select default or first
            setSelectedAddress(defaultAddress || response.data[0]);
          }
          // If current address still exists, keep it selected
        } else {
          // No addresses available
          setSelectedAddress(null);
        }

        console.log(`📍 Loaded ${response.data.length} addresses`);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      setAlertConfig({
        visible: true,
        title: 'Address Loading Failed',
        message: 'Could not load your addresses. Please try again.',
        type: 'error'
      });
    } finally {
      setAddressesLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    
    try {
      // Prepare order items for API
      const orderItems = items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }));

      // Create order with address information
      const response = await apiClient.post('/orders', {
        items: orderItems,
        paymentMethod: selectedPaymentMethod,
        total: total,
        deliveryAddress: selectedAddress
      });

      if (response.data) {
        // Clear cart if this was a cart checkout
        if (type === 'cart') {
          await clearCart();
        }

        setAlertConfig({
          visible: true,
          title: 'Order Placed Successfully!',
          message: `Your order has been placed and will be delivered to ${selectedAddress?.name} at ${selectedAddress?.addressLine1}, ${selectedAddress?.city}.`,
          type: 'success'
        });

        // Navigate back to home after a delay
        setTimeout(() => {
          (navigation as any).reset({
            index: 0,
            routes: [{ name: 'AppTabs' }],
          });
        }, 3000);
      }
    } catch (error: any) {
      console.error('Order creation failed:', error);
      setAlertConfig({
        visible: true,
        title: 'Order Failed',
        message: error.response?.data?.message || 'Failed to place order. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderOrderItem = ({ item }: { item: CheckoutItem }) => (
    <View style={styles.orderItem}>
      <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.name}</Text>
        {item.shopName && (
          <Text style={styles.shopName}>by {item.shopName}</Text>
        )}
        <Text style={styles.itemPrice}>${item.price.toFixed(2)} x {item.quantity}</Text>
      </View>
      <Text style={styles.itemTotal}>${(item.price * item.quantity).toFixed(2)}</Text>
    </View>
  );

  const renderPaymentMethod = (method: typeof paymentMethods[0]) => (
    <TouchableOpacity
      key={method.id}
      style={[
        styles.paymentMethod,
        selectedPaymentMethod === method.name && styles.selectedPaymentMethod
      ]}
      onPress={() => setSelectedPaymentMethod(method.name)}
    >
      <View style={styles.paymentMethodContent}>
        <Ionicons 
          name={method.icon as any} 
          size={24} 
          color={selectedPaymentMethod === method.name ? colors.primary : colors.mutedForeground} 
        />
        <Text style={[
          styles.paymentMethodText,
          selectedPaymentMethod === method.name && styles.selectedPaymentMethodText
        ]}>
          {method.name}
        </Text>
      </View>
      <View style={[
        styles.radioButton,
        selectedPaymentMethod === method.name && styles.selectedRadioButton
      ]}>
        {selectedPaymentMethod === method.name && (
          <View style={styles.radioButtonInner} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <FlatList
            data={items}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <View style={styles.headerActions}>
              {addressesLoading && (
                <ActivityIndicator 
                  size="small" 
                  color={colors.primary} 
                  style={{ marginRight: 8 }} 
                />
              )}
              <TouchableOpacity onPress={handleAddressManagement}>
                <Text style={styles.manageText}>Manage</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {addressesLoading ? (
            <View style={styles.addressLoading}>
              <ActivityIndicator color={colors.primary} size="small" />
              <Text style={styles.loadingText}>Loading addresses...</Text>
            </View>
          ) : addresses.length === 0 ? (
            <View style={styles.noAddressContainer}>
              <Ionicons name="location-outline" size={48} color={colors.mutedForeground} />
              <Text style={styles.noAddressText}>No addresses found</Text>
              <Text style={styles.noAddressSubtext}>Please add a delivery address to continue</Text>
              <TouchableOpacity
                style={styles.addAddressButton}
                onPress={handleAddressManagement}
              >
                <Text style={styles.addAddressButtonText}>Add Address</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {addresses.map((address) => (
                <TouchableOpacity
                  key={address.id}
                  style={[
                    styles.addressCard,
                    selectedAddress?.id === address.id && styles.selectedAddressCard
                  ]}
                  onPress={() => setSelectedAddress(address)}
                >
                  <View style={styles.addressHeader}>
                    <View style={styles.addressTypeContainer}>
                      <Ionicons 
                        name={getAddressTypeIcon(address.type)} 
                        size={16} 
                        color={colors.primary} 
                      />
                      <Text style={styles.addressTypeText}>
                        {getAddressTypeLabel(address.type)}
                      </Text>
                      {address.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultText}>Default</Text>
                        </View>
                      )}
                    </View>
                    <View style={[
                      styles.radioButton,
                      selectedAddress?.id === address.id && styles.selectedRadioButton
                    ]}>
                      {selectedAddress?.id === address.id && (
                        <View style={styles.radioButtonInner} />
                      )}
                    </View>
                  </View>
                  
                  <Text style={styles.addressName}>{address.name}</Text>
                  <Text style={styles.addressPhone}>{address.phone}</Text>
                  <Text style={styles.addressText}>{formatAddress(address)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          {paymentMethods.map(renderPaymentMethod)}
        </View>

        {/* Order Total */}
        <View style={styles.section}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Delivery Fee:</Text>
            <Text style={styles.totalValue}>$0.00</Text>
          </View>
          <View style={[styles.totalRow, styles.finalTotal]}>
            <Text style={styles.finalTotalLabel}>Total:</Text>
            <Text style={styles.finalTotalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.placeOrderButton, 
            (loading || !selectedAddress) && styles.disabledButton
          ]}
          onPress={handlePlaceOrderPress}
          disabled={loading || !selectedAddress}
        >
          {loading ? (
            <ActivityIndicator color={colors.primaryForeground} size="small" />
          ) : (
            <Text style={styles.placeOrderButtonText}>
              {!selectedAddress 
                ? 'Select Address to Continue' 
                : `Place Order - $${total.toFixed(2)}`
              }
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Order Confirmation Dialog */}
      <CustomAlert
        visible={showConfirmDialog}
        title="Confirm Your Order"
        message={getOrderSummaryText()}
        type="info"
        onConfirm={handleConfirmOrder}
        onClose={handleCancelOrder}
        confirmText="Place Order"
        cancelText="Cancel"
        showCancel={true}
      />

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
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.foreground,
  },
  headerRight: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.foreground,
    marginBottom: 12,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 4,
  },
  shopName: {
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedPaymentMethod: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  paymentMethodContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodText: {
    fontSize: 16,
    color: colors.foreground,
    marginLeft: 12,
  },
  selectedPaymentMethodText: {
    color: colors.primary,
    fontWeight: '600',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRadioButton: {
    borderColor: colors.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    color: colors.foreground,
  },
  totalValue: {
    fontSize: 16,
    color: colors.foreground,
  },
  finalTotal: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 8,
  },
  finalTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.foreground,
  },
  finalTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  placeOrderButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  placeOrderButtonText: {
    color: colors.primaryForeground,
    fontSize: 18,
    fontWeight: 'bold',
  },
  // Address-related styles
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  manageText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  addressLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  noAddressContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  noAddressText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginTop: 12,
    textAlign: 'center',
  },
  noAddressSubtext: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 4,
    textAlign: 'center',
  },
  addAddressButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  addAddressButtonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  addressCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedAddressCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  addressTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground,
    marginLeft: 6,
  },
  defaultBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  defaultText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primaryForeground,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 4,
  },
  addressPhone: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginBottom: 6,
  },
  addressText: {
    fontSize: 14,
    color: colors.foreground,
    lineHeight: 20,
  },
});

export default CheckoutScreen;

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import apiClient from '../../api/client';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
    images: string[];
    price: number;
  };
}

interface OrderAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface OrderTracking {
  id: string;
  status: string;
  timestamp: string;
  description: string;
  location?: string;
  isCompleted?: boolean;
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  shippingAddress: OrderAddress;
  tracking: OrderTracking[];
}

interface OrderDetailsScreenProps {
  route: {
    params: {
      orderId: string;
    };
  };
  navigation: any;
}

const OrderDetailsScreen = ({ route, navigation }: any) => {
  const { orderId } = route.params;
  const { colors } = useTheme();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrderDetails = async () => {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order details:', error);
      Alert.alert('Error', 'Failed to load order details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrderDetails();
  };

  const getStatusColor = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    switch (normalizedStatus) {
      case 'completed':
      case 'delivered': return '#10B981'; // Green
      case 'shipped': return '#3B82F6'; // Blue
      case 'out_for_delivery': return '#8B5CF6'; // Purple
      case 'processing': return '#F59E0B'; // Orange
      case 'pending': return '#6B7280'; // Gray
      case 'cancelled': return '#EF4444'; // Red
      default: return colors.mutedForeground;
    }
  };

  const getStatusIcon = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    switch (normalizedStatus) {
      case 'completed':
      case 'delivered': return 'checkmark-circle';
      case 'shipped': return 'airplane';
      case 'out_for_delivery': return 'car-sport';
      case 'processing': return 'refresh';
      case 'pending': return 'time';
      case 'cancelled': return 'close-circle';
      default: return 'help-circle';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return `৳${price.toLocaleString()}`;
  };

  const renderTrackingTimeline = () => {
    if (!order) return [];

    const currentStatus = order.status.toLowerCase();
    
    // Define all possible tracking steps
    const allTrackingSteps = [
      {
        id: '1',
        status: 'pending',
        timestamp: order.createdAt,
        description: 'Order placed successfully',
        location: 'Online',
        isCompleted: true, // Always completed since order exists
      },
      {
        id: '2',
        status: 'processing',
        timestamp: order.updatedAt,
        description: 'Order is being processed',
        location: 'Warehouse',
        isCompleted: ['processing', 'out_for_delivery', 'shipped', 'delivered', 'completed'].includes(currentStatus),
      },
      {
        id: '3',
        status: 'out_for_delivery',
        timestamp: order.updatedAt,
        description: 'Order is out for delivery',
        location: 'Delivery Van',
        isCompleted: ['out_for_delivery', 'shipped', 'delivered', 'completed'].includes(currentStatus),
      },
      {
        id: '4',
        status: 'shipped',
        timestamp: order.updatedAt,
        description: 'Order has been shipped',
        location: 'Distribution Center',
        isCompleted: ['shipped', 'delivered', 'completed'].includes(currentStatus),
      },
      {
        id: '5',
        status: 'delivered',
        timestamp: order.updatedAt,
        description: 'Order delivered successfully',
        location: 'Customer Address',
        isCompleted: ['delivered', 'completed'].includes(currentStatus),
      },
    ];

    // Handle cancelled orders
    if (currentStatus === 'cancelled') {
      return [
        {
          id: '1',
          status: 'pending',
          timestamp: order.createdAt,
          description: 'Order placed successfully',
          location: 'Online',
          isCompleted: true,
        },
        {
          id: '2',
          status: 'cancelled',
          timestamp: order.updatedAt,
          description: 'Order has been cancelled',
          location: 'System',
          isCompleted: true,
        },
      ];
    }

    return allTrackingSteps;
  };

  const styles = StyleSheet.create({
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
      padding: 8,
      marginLeft: -8,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
    },
    scrollContainer: {
      paddingBottom: 20,
    },
    section: {
      backgroundColor: colors.card,
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 12,
    },
    orderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    orderNumber: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
    },
    orderDate: {
      fontSize: 14,
      color: colors.mutedForeground,
      marginTop: 4,
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.muted,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      marginLeft: 4,
      textTransform: 'capitalize',
    },
    orderItem: {
      flexDirection: 'row',
      marginBottom: 12,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    productImage: {
      width: 60,
      height: 60,
      borderRadius: 8,
      backgroundColor: colors.muted,
    },
    placeholderImage: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    productInfo: {
      flex: 1,
      marginLeft: 12,
    },
    productName: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
      marginBottom: 4,
    },
    productPrice: {
      fontSize: 14,
      color: colors.foreground,
      fontWeight: '600',
    },
    productQuantity: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 2,
    },
    addressText: {
      fontSize: 14,
      color: colors.foreground,
      lineHeight: 20,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
    },
    totalLabel: {
      fontSize: 14,
      color: colors.mutedForeground,
    },
    totalValue: {
      fontSize: 14,
      color: colors.foreground,
    },
    grandTotalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 8,
    },
    grandTotalLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
    },
    grandTotalValue: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.primary,
    },
    trackingItem: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    trackingIconContainer: {
      width: 40,
      alignItems: 'center',
    },
    trackingIcon: {
      width: 24,
      height: 24,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    trackingLine: {
      width: 2,
      flex: 1,
      marginTop: 4,
    },
    trackingContent: {
      flex: 1,
      marginLeft: 12,
      paddingBottom: 8,
    },
    trackingStatus: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.foreground,
      textTransform: 'capitalize',
    },
    trackingDescription: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginTop: 2,
    },
    trackingTime: {
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 4,
    },
    trackingLocation: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontStyle: 'italic',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      fontSize: 16,
      color: colors.mutedForeground,
      marginTop: 12,
    },
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.loadingContainer}>
          <Ionicons name="time-outline" size={48} color={colors.mutedForeground} />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.mutedForeground} />
          <Text style={styles.loadingText}>Order not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const trackingData = renderTrackingTimeline();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Order Header */}
        <View style={styles.section}>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderNumber}>Order #{order.id.slice(-8).toUpperCase()}</Text>
              <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
            </View>
            <View style={[styles.statusContainer, { backgroundColor: getStatusColor(order.status) + '20' }]}>
              <Ionicons 
                name={getStatusIcon(order.status) as any} 
                size={14} 
                color={getStatusColor(order.status)} 
              />
              <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                {order.status}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Tracking */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Tracking</Text>
          {trackingData.map((tracking, index) => {
            const isCompleted = tracking.isCompleted;
            const isCurrent = !isCompleted && index > 0 && trackingData[index - 1]?.isCompleted;
            const isPending = !isCompleted && !isCurrent;
            
            return (
              <View key={tracking.id} style={styles.trackingItem}>
                <View style={styles.trackingIconContainer}>
                  <View style={[
                    styles.trackingIcon, 
                    { 
                      backgroundColor: isCompleted 
                        ? getStatusColor(tracking.status) 
                        : isCurrent 
                          ? getStatusColor(tracking.status) + '40' 
                          : colors.muted,
                      borderWidth: isCurrent ? 2 : 0,
                      borderColor: isCurrent ? getStatusColor(tracking.status) : 'transparent',
                    }
                  ]}>
                    <Ionicons 
                      name={getStatusIcon(tracking.status) as any} 
                      size={12} 
                      color={isCompleted ? "white" : isCurrent ? getStatusColor(tracking.status) : colors.mutedForeground} 
                    />
                  </View>
                  {index < trackingData.length - 1 && (
                    <View style={[
                      styles.trackingLine, 
                      { 
                        backgroundColor: isCompleted 
                          ? getStatusColor(tracking.status) 
                          : colors.border 
                      }
                    ]} />
                  )}
                </View>
                <View style={styles.trackingContent}>
                  <Text style={[
                    styles.trackingStatus,
                    { 
                      color: isCompleted 
                        ? colors.foreground 
                        : isCurrent 
                          ? getStatusColor(tracking.status) 
                          : colors.mutedForeground 
                    }
                  ]}>
                    {tracking.status === 'out_for_delivery' 
                      ? 'Out for Delivery' 
                      : tracking.status.charAt(0).toUpperCase() + tracking.status.slice(1)}
                  </Text>
                  <Text style={[
                    styles.trackingDescription,
                    { 
                      color: isCompleted || isCurrent 
                        ? colors.mutedForeground 
                        : colors.mutedForeground + '80' 
                    }
                  ]}>
                    {tracking.description}
                  </Text>
                  {(isCompleted || isCurrent) && (
                    <Text style={styles.trackingTime}>
                      {formatDate(tracking.timestamp)}
                    </Text>
                  )}
                  {tracking.location && (isCompleted || isCurrent) && (
                    <Text style={styles.trackingLocation}>📍 {tracking.location}</Text>
                  )}
                  {isPending && (
                    <Text style={[styles.trackingTime, { color: colors.mutedForeground + '60' }]}>
                      Pending
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items ({order.items.length})</Text>
          {order.items.map((item) => {
            // Handle image URL properly with fallbacks
            const imageUrl = item.product.images && item.product.images.length > 0 
              ? item.product.images[0] 
              : null; // Use null for no image instead of external placeholder
            
            return (
              <View key={item.id} style={styles.orderItem}>
                {imageUrl ? (
                  <Image 
                    source={{ uri: imageUrl }}
                    style={styles.productImage}
                    onError={(error) => {
                      console.log('Image load error:', error.nativeEvent.error);
                    }}
                  />
                ) : (
                  <View style={[styles.productImage, styles.placeholderImage]}>
                    <Ionicons name="image-outline" size={24} color={colors.mutedForeground} />
                  </View>
                )}
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{item.product.name}</Text>
                  <Text style={styles.productPrice}>{formatPrice(item.price)}</Text>
                  <Text style={styles.productQuantity}>Qty: {item.quantity}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Shipping Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <Text style={styles.addressText}>
            {order.shippingAddress.street}{'\n'}
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}{'\n'}
            {order.shippingAddress.country}
          </Text>
        </View>

        {/* Payment Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Information</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Payment Method</Text>
            <Text style={styles.totalValue}>{order.paymentMethod}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>
              {formatPrice(order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0))}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Shipping</Text>
            <Text style={styles.totalValue}>৳0</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>{formatPrice(order.totalAmount)}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default OrderDetailsScreen;

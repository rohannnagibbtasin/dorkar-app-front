import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';

interface CartTabIconProps {
  focused: boolean;
  color: string;
  size: number;
}

const CartTabIcon: React.FC<CartTabIconProps> = ({ focused, color, size }) => {
  const { getCartCount } = useCart();
  const { colors } = useTheme();
  const cartCount = getCartCount();
  const iconName = focused ? 'bag' : 'bag-outline';

  return (
    <View style={styles.container}>
      <Ionicons name={iconName as any} size={size} color={color} />
      {cartCount > 0 && (
        <View style={[styles.badge, { backgroundColor: colors.destructive }]}>
          <Text style={[styles.badgeText, { color: colors.destructiveForeground }]}>
            {cartCount > 99 ? '99+' : cartCount}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: 'white',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default CartTabIcon;

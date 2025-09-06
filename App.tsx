import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { WishlistProvider } from './src/contexts/WishlistContext';
import { CartProvider } from './src/contexts/CartContext';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <WishlistProvider>
          <CartProvider>
            <AppNavigator />
          </CartProvider>
        </WishlistProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
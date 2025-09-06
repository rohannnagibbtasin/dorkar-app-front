import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import api from '../../api/client';
import { useTheme } from '../../contexts/ThemeContext';
import SearchBar from '../../components/SearchBar';
import AISearchModal from '../../components/AISearchModal';
import HorizontalCategoryGrid from '../../components/HorizontalCategoryGrid';
import CategoryWithProducts from '../../components/CategoryWithProducts';
import BannerSlider from '../../components/BannerSlider';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

interface Category {
  id: string;
  name: string;
  nameLocal?: string;
  icon?: string;
  description?: string;
}

const HomeScreen = () => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAIModalVisible, setIsAIModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Increment refresh key to trigger re-mounting of child components
      // This will cause all child components to fetch fresh data
      setRefreshKey(prev => prev + 1);
      
      // Small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));
      
    } catch (error) {
      console.error('Error refreshing home data:', error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleProductPress = (product: { id: string; name: string; price: number; image: string }) => {
    // Navigate to product details screen
    (navigation as any).navigate('Product', { productId: product.id });
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleSearchPress = () => {
    if (searchQuery.trim()) {
      (navigation as any).navigate('SearchResults', { initialQuery: searchQuery });
    } else {
      (navigation as any).navigate('SearchResults');
    }
  };

  const handleAISearchPress = () => {
    setIsAIModalVisible(true);
  };

  const handleCloseAIModal = () => {
    setIsAIModalVisible(false);
  };

  // Clear search input when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setSearchQuery('');
    }, [])
  );

  const handleCategoryPress = (category: Category) => {
    // Navigate to category products screen
    (navigation as any).navigate('CategoryProducts', { 
      categoryId: category.id,
      categoryName: category.name,
      categoryNameLocal: category.nameLocal
    });
  };

  const handleSeeMoreCategoriesPress = () => {
    // Navigate to all categories screen
    (navigation as any).navigate('AllCategories');
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <SearchBar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchPress={handleSearchPress}
        onAISearchPress={handleAISearchPress}
      />

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        bounces={true}
        alwaysBounceVertical={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary, colors.secondary]}
            progressBackgroundColor={colors.card}
            title="Pull to refresh"
            titleColor={colors.mutedForeground}
          />
        }
      >
        {/* Banner Section */}
        <BannerSlider key={`banner-${refreshKey}`} />

        {/* Horizontal Categories Section */}
        <HorizontalCategoryGrid 
          key={`categories-${refreshKey}`}
          onCategoryPress={handleCategoryPress}
          onSeeMorePress={handleSeeMoreCategoriesPress}
        />
        
        {/* Categories with Products Section */}
        <CategoryWithProducts 
          key={`products-${refreshKey}`}
          onProductPress={handleProductPress}
        />
      </ScrollView>

      <AISearchModal
        visible={isAIModalVisible}
        onClose={handleCloseAIModal}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
});

export default HomeScreen;

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../api/client';

interface Category {
  id: string;
  name: string;
  nameLocal?: string;
  icon?: string;
  description?: string;
}

interface HorizontalCategoryGridProps {
  onCategoryPress?: (category: Category) => void;
  onSeeMorePress?: () => void;
}

const HorizontalCategoryGrid: React.FC<HorizontalCategoryGridProps> = ({ 
  onCategoryPress, 
  onSeeMorePress 
}) => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Animation values for loading
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    if (loading) {
      // Start loading animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
    
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      Alert.alert('Error', 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryPress = (category: Category) => {
    if (onCategoryPress) {
      onCategoryPress(category);
    } else {
      // Default navigation behavior
      Alert.alert('Category Selected', `You selected ${category.name}`);
    }
  };

  const handleSeeMorePress = () => {
    if (onSeeMorePress) {
      onSeeMorePress();
    } else {
      Alert.alert('See More', 'Navigate to all categories screen');
    }
  };

  const renderSeeMoreButton = () => (
    <TouchableOpacity
      style={[
        styles.seeMoreButton, 
        { 
          backgroundColor: colors.primary,
          borderColor: colors.primary 
        }
      ]}
      onPress={handleSeeMorePress}
      activeOpacity={0.7}
    >
      <View style={styles.seeMoreContent}>
        <Text style={[styles.seeMoreIcon, { color: colors.primaryForeground }]}>
          →
        </Text>
        <Text
          style={[styles.seeMoreText, { color: colors.primaryForeground }]}
          numberOfLines={2}
        >
          {language === 'bn' ? 'আরো দেখুন' : 'See More'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = (item: Category) => (
    <TouchableOpacity
      key={item.id}
      style={[
        styles.categoryItem, 
        { 
          backgroundColor: colors.card,
          borderColor: colors.border 
        }
      ]}
      onPress={() => handleCategoryPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.categoryIconContainer}>
        <Text style={styles.categoryIcon}>
          {item.icon || '📦'}
        </Text>
      </View>
      <Text
        style={[styles.categoryName, { color: colors.foreground }]}
        numberOfLines={2}
      >
        {language === 'bn' && item.nameLocal ? item.nameLocal : item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSkeletonOnly = () => {
    return Array.from({ length: 7 }).map((_, index) => (
      <Animated.View
        key={index}
        style={[
          styles.skeletonCategoryItem,
          { 
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: fadeAnim,
          },
        ]}
      >
        <View style={[styles.skeletonCategoryIcon, { backgroundColor: colors.secondary }]} />
        <View style={[styles.skeletonCategoryText, { backgroundColor: colors.secondary }]} />
      </Animated.View>
    ));
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
          style={styles.scrollView}
        >
          {renderSkeletonOnly()}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        style={styles.scrollView}
      >
        {categories.map(renderCategoryItem)}
        {renderSeeMoreButton()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 5,
  },
  scrollView: {
    paddingLeft: 10,
  },
  scrollContainer: {
    paddingRight: 10,
  },
  categoryItem: {
    width: 60,
    height: 70,
    borderRadius: 10,
    padding: 6,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  categoryIconContainer: {
    marginBottom: 4,
  },
  categoryIcon: {
    fontSize: 20,
    textAlign: 'center',
  },
  categoryName: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 11,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  seeMoreButton: {
    width: 80,
    height: 70,
    borderRadius: 15,
    padding: 8,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  seeMoreContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  seeMoreIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 2,
  },
  seeMoreText: {
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 10,
    textTransform: 'uppercase',
  },
  // Skeleton loading styles
  skeletonCategoryItem: {
    width: 60,
    height: 70,
    borderRadius: 10,
    padding: 6,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  skeletonCategoryIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginBottom: 4,
  },
  skeletonCategoryText: {
    width: 40,
    height: 8,
    borderRadius: 4,
  },
});

export default HorizontalCategoryGrid;

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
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

interface CategoryGridProps {
  onCategoryPress?: (category: Category) => void;
}

const CategoryGrid: React.FC<CategoryGridProps> = ({ onCategoryPress }) => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  const getDefaultIcon = (categoryName: string): string => {
    const iconMap: { [key: string]: string } = {
      'grocery': '🛒',
      'pharmacy': '💊',
      'fashion & garments': '👗',
      'mobile shop': '📱',
      'restaurant & food': '🍽️',
      'library & stationery': '📚',
      'furniture': '🪑',
    };
    return iconMap[categoryName.toLowerCase()] || '📦';
  };

  const renderCategoryItem = (item: Category) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.categoryItem, { backgroundColor: colors.card }]}
      onPress={() => handleCategoryPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.categoryIconContainer}>
        <Text style={styles.categoryIcon}>
          {item.icon || getDefaultIcon(item.name)}
        </Text>
      </View>
      <Text
        style={[styles.categoryName, { color: colors.textPrimary }]}
        numberOfLines={2}
      >
        {language === 'bn' && item.nameLocal ? item.nameLocal : item.name}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, { color: colors.textPrimary }]}>
          Loading categories...
        </Text>
      </View>
    );
  }

  // Render categories in a grid layout without FlatList
  const renderCategoriesGrid = () => {
    const rows = [];
    for (let i = 0; i < categories.length; i += 2) {
      const pair = categories.slice(i, i + 2);
      rows.push(
        <View key={i} style={styles.row}>
          {pair.map((item) => renderCategoryItem(item))}
          {pair.length === 1 && <View style={styles.categoryItem} />}
        </View>
      );
    }
    return rows;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        {language === 'bn' ? 'বিভাগসমূহ' : 'Categories'}
      </Text>
      <View style={styles.gridContainer}>
        {renderCategoriesGrid()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  gridContainer: {
    paddingHorizontal: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  categoryItem: {
    flex: 1,
    maxWidth: '48%',
    aspectRatio: 1,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  categoryIconContainer: {
    marginBottom: 10,
  },
  categoryIcon: {
    fontSize: 32,
    textAlign: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 18,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
});

export default CategoryGrid;

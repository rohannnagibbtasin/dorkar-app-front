import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  FlatList,
  ScrollView,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

const { width } = Dimensions.get('window');
const itemWidth = (width - 45) / 2; // 45 = padding (15*2) + gap (15)

const AllCategoriesScreen = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Animation values for loading
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.8);

  useEffect(() => {
    if (loading) {
      // Start loading animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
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
    // Navigate to category products screen
    (navigation as any).navigate('CategoryProducts', {
      categoryId: category.id,
      categoryName: category.name,
      categoryNameLocal: category.nameLocal,
    });
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[styles.categoryItem, { backgroundColor: colors.card }]}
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
      {item.description && (
        <Text
          style={[styles.categoryDescription, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {item.description}
        </Text>
      )}
    </TouchableOpacity>
  );

  const renderLoadingSkeletons = () => {
    return Array.from({ length: 8 }).map((_, index) => (
      <Animated.View
        key={index}
        style={[
          styles.skeletonItem,
          { backgroundColor: colors.card },
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={[styles.skeletonIcon, { backgroundColor: colors.secondary }]} />
        <View style={[styles.skeletonTitle, { backgroundColor: colors.secondary }]} />
        <View style={[styles.skeletonSubtitle, { backgroundColor: colors.secondary }]} />
      </Animated.View>
    ));
  };

  const renderBeautifulLoading = () => (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {language === 'bn' ? 'সব বিভাগ' : 'All Categories'}
        </Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.loadingMainContainer}>
        <Animated.View
          style={[
            styles.loadingIconContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={[styles.loadingIconCircle, { backgroundColor: colors.primary }]}>
            <ActivityIndicator size="large" color={colors.primaryForeground} />
          </View>
          <Text style={[styles.loadingTitle, { color: colors.foreground }]}>
            {language === 'bn' ? 'বিভাগ লোড হচ্ছে...' : 'Loading Categories...'}
          </Text>
          <Text style={[styles.loadingSubtitle, { color: colors.mutedForeground }]}>
            {language === 'bn' ? 'অনুগ্রহ করে অপেক্ষা করুন' : 'Please wait a moment'}
          </Text>
        </Animated.View>
        
        <View style={styles.skeletonContainer}>
          <View style={[styles.skeletonList, styles.row]}>
            {renderLoadingSkeletons()}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );

  if (loading) {
    return renderBeautifulLoading();
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {language === 'bn' ? 'সব বিভাগ' : 'All Categories'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
        columnWrapperStyle={styles.row}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  placeholder: {
    width: 34, // Same width as back button to center title
  },
  content: {
    flex: 1,
  },
  categoriesContainer: {
    padding: 15,
  },
  row: {
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: itemWidth,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  categoryIconContainer: {
    marginBottom: 12,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 28,
    textAlign: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  // Beautiful loading styles
  loadingMainContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  loadingIconContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
  },
  skeletonContainer: {
    flex: 1,
  },
  skeletonList: {
    paddingBottom: 20,
    paddingHorizontal: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  skeletonItem: {
    width: itemWidth,
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  skeletonIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 12,
  },
  skeletonTitle: {
    height: 16,
    borderRadius: 8,
    marginBottom: 8,
    width: '80%',
  },
  skeletonSubtitle: {
    height: 12,
    borderRadius: 6,
    width: '60%',
  },
});

export default AllCategoriesScreen;

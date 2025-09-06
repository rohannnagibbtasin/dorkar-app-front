import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Animated,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../api/client';

interface Banner {
  id: string;
  title?: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  isActive: boolean;
  order: number;
}

interface BannerSliderProps {
  onBannerPress?: (banner: Banner) => void;
}

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - 20; // 10px margin on each side
const BANNER_HEIGHT = 180;

const BannerSlider: React.FC<BannerSliderProps> = ({ onBannerPress }) => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);
  const autoSlideTimer = useRef<NodeJS.Timeout | null>(null);
  const isManualScrolling = useRef(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length > 1) {
      startAutoSlide();
      // Set initial scroll position to the first actual banner (skip the duplicate)
      setTimeout(() => {
        scrollToIndex(0, false);
      }, 100);
    }
    return () => {
      if (autoSlideTimer.current) {
        clearInterval(autoSlideTimer.current);
      }
    };
  }, [banners]);

  const fetchBanners = async () => {
    try {
      const response = await api.get('/banners');
      const activeBanners = (response.data || [])
        .filter((banner: Banner) => banner.isActive)
        .sort((a: Banner, b: Banner) => a.order - b.order);
      setBanners(activeBanners);
    } catch (error) {
      console.error('Error fetching banners:', error);
      // Set a default banner if API fails
      setBanners([{
        id: 'default',
        title: language === 'bn' ? 'বিশেষ অফার' : 'Special Offers',
        subtitle: language === 'bn' ? 'নির্বাচিত পণ্যে ৫০% পর্যন্ত ছাড়' : 'Up to 50% off on selected items',
        imageUrl: '',
        isActive: true,
        order: 1
      }]);
    } finally {
      setLoading(false);
    }
  };

  const startAutoSlide = () => {
    if (autoSlideTimer.current) {
      clearInterval(autoSlideTimer.current);
    }
    
    autoSlideTimer.current = setInterval(() => {
      setCurrentIndex(prevIndex => {
        const nextIndex = (prevIndex + 1) % banners.length;
        scrollToIndex(nextIndex);
        return nextIndex;
      });
    }, 1000); // Auto slide every 1 second (very fast)
  };

  const scrollToIndex = (index: number, animated: boolean = true) => {
    if (scrollViewRef.current) {
      // For circular scrolling, we need to account for the extra banners
      const actualIndex = banners.length > 1 ? index + 1 : index;
      scrollViewRef.current.scrollTo({
        x: actualIndex * BANNER_WIDTH,
        animated,
      });
    }
  };

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    let index = Math.round(scrollPosition / BANNER_WIDTH);
    
    if (banners.length > 1) {
      // Account for the extra banners in circular scrolling
      index = index - 1; // Subtract 1 because we added the last banner at the beginning
      // Clamp index to valid range for display purposes
      index = Math.max(0, Math.min(index, banners.length - 1));
    }
    
    setCurrentIndex(index);
  };

  const handleScrollBeginDrag = () => {
    isManualScrolling.current = true;
    if (autoSlideTimer.current) {
      clearInterval(autoSlideTimer.current);
    }
  };

  const handleMomentumScrollEnd = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    let index = Math.round(scrollPosition / BANNER_WIDTH);
    
    if (banners.length > 1) {
      // Account for the extra banners in circular scrolling
      index = index - 1; // Subtract 1 because we added the last banner at the beginning
      
      if (isManualScrolling.current) {
        // Handle circular scrolling for manual interactions
        if (index >= banners.length) {
          // User scrolled to the duplicate first banner at the end
          setTimeout(() => {
            if (scrollViewRef.current) {
              scrollViewRef.current.scrollTo({
                x: 1 * BANNER_WIDTH, // Go to actual first banner
                animated: false,
              });
            }
            setCurrentIndex(0);
          }, 50);
          return;
        } else if (index < 0) {
          // User scrolled to the duplicate last banner at the beginning
          setTimeout(() => {
            if (scrollViewRef.current) {
              scrollViewRef.current.scrollTo({
                x: banners.length * BANNER_WIDTH, // Go to actual last banner
                animated: false,
              });
            }
            setCurrentIndex(banners.length - 1);
          }, 50);
          return;
        }
      }
      
      // Clamp index to valid range
      index = Math.max(0, Math.min(index, banners.length - 1));
    }
    
    setCurrentIndex(index);
    isManualScrolling.current = false;
    
    // Restart auto-slide after manual interaction
    if (banners.length > 1) {
      setTimeout(() => {
        startAutoSlide();
      }, 2000); // Wait 2 seconds before restarting auto-slide
    }
  };

  const handleBannerPress = (banner: Banner) => {
    if (onBannerPress) {
      onBannerPress(banner);
    }
  };

  const renderBanner = (banner: Banner, index: number) => (
    <TouchableOpacity
      key={`${banner.id}-${index}`}
      style={[styles.bannerItem, { backgroundColor: colors.card }]}
      onPress={() => handleBannerPress(banner)}
      activeOpacity={0.8}
    >
      {banner.imageUrl ? (
        <Image
          source={{ uri: banner.imageUrl }}
          style={styles.bannerImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.placeholderBanner, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="gift-outline" size={60} color={colors.primary} />
        </View>
      )}
      
      {/* Overlay content */}
      {(banner.title || banner.subtitle) && (
        <View style={styles.bannerOverlay}>
          <View style={styles.bannerContent}>
            {banner.title && (
              <Text style={[styles.bannerTitle, { color: colors.background }]}>
                {banner.title}
              </Text>
            )}
            {banner.subtitle && (
              <Text style={[styles.bannerSubtitle, { color: colors.background }]}>
                {banner.subtitle}
              </Text>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderPaginationDots = () => {
    if (banners.length <= 1) return null;

    return (
      <View style={styles.paginationContainer}>
        {banners.map((_, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.paginationDot,
              {
                backgroundColor: index === currentIndex ? colors.primary : colors.mutedForeground,
                opacity: index === currentIndex ? 1 : 0.5,
              },
            ]}
            onPress={() => {
              setCurrentIndex(index);
              scrollToIndex(index);
            }}
          />
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={[styles.skeletonBanner, { backgroundColor: colors.card }]}>
          <Animated.View style={[styles.skeletonContent, { backgroundColor: colors.secondary }]} />
        </View>
      </View>
    );
  }

  if (banners.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.scrollView}
        decelerationRate="fast"
      >
        {/* Add last banner at the beginning for circular effect */}
        {banners.length > 1 && renderBanner(banners[banners.length - 1], -1)}
        
        {/* Render all banners */}
        {banners.map((banner, index) => renderBanner(banner, index))}
        
        {/* Add first banner at the end for circular effect */}
        {banners.length > 1 && renderBanner(banners[0], banners.length)}
      </ScrollView>
      
      {renderPaginationDots()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
    marginVertical: 15,
  },
  scrollView: {
    borderRadius: 16,
  },
  bannerItem: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  placeholderBanner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  bannerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  skeletonBanner: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 16,
    padding: 15,
    justifyContent: 'flex-end',
  },
  skeletonContent: {
    height: 60,
    borderRadius: 8,
    opacity: 0.3,
  },
});

export default BannerSlider;

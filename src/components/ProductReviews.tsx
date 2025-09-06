import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { StarRating } from './StarRating';
import { ReviewCard } from './ReviewCard';
import { WriteReview } from './WriteReview';
import apiClient from '../api/client';

interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    id: string;
    name?: string;
  };
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<number, number>;
}

interface ProductReviewsProps {
  productId: string;
  productName: string;
  nested?: boolean; // Add this prop to control when used inside another scrollable
  maxItems?: number; // Limit items when nested
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({
  productId,
  productName,
  nested = false,
  maxItems = 5,
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMoreReviews, setHasMoreReviews] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchReviews = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else if (pageNum > 1) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      // Fetch product reviews
      const reviewsResponse = await apiClient.get(`/reviews/product/${productId}`, {
        params: { page: pageNum, limit: 10 }
      });

      const { reviews: newReviews, stats, pagination } = reviewsResponse.data.data;

      if (pageNum === 1) {
        setReviews(newReviews);
        setReviewStats(stats);
      } else {
        setReviews(prev => [...prev, ...newReviews]);
      }

      setHasMoreReviews(pagination.page < pagination.pages);

      // Fetch user's review for this product
      try {
        const userReviewResponse = await apiClient.get(`/reviews/product/${productId}/my-review`);
        setUserReview(userReviewResponse.data.data);
      } catch (error) {
        // User hasn't reviewed this product yet
        setUserReview(null);
      }

    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleRefresh = () => {
    setPage(1);
    setHasMoreReviews(true);
    fetchReviews(1, true);
  };

  const handleLoadMore = () => {
    if (hasMoreReviews && !loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchReviews(nextPage);
    }
  };

  const handleReviewSubmitted = () => {
    handleRefresh();
  };

  const renderRatingDistribution = () => {
    if (!reviewStats) return null;

    return (
      <View style={styles.distributionContainer}>
        {[5, 4, 3, 2, 1].map(rating => {
          const count = reviewStats.ratingDistribution[rating] || 0;
          const percentage = reviewStats.totalReviews > 0 
            ? (count / reviewStats.totalReviews) * 100 
            : 0;

          return (
            <View key={rating} style={styles.distributionRow}>
              <Text style={styles.distributionRating}>{rating}</Text>
              <StarRating rating={1} maxStars={1} size={12} interactive={false} />
              <View style={styles.distributionBar}>
                <View 
                  style={[
                    styles.distributionFill, 
                    { width: `${percentage}%` }
                  ]} 
                />
              </View>
              <Text style={styles.distributionCount}>({count})</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.overallRating}>
        <Text style={styles.ratingNumber}>
          {reviewStats?.averageRating.toFixed(1) || '0.0'}
        </Text>
        <StarRating 
          rating={reviewStats?.averageRating || 0} 
          size={20}
          interactive={false}
        />
        <Text style={styles.totalReviews}>
          ({reviewStats?.totalReviews || 0} review{(reviewStats?.totalReviews || 0) !== 1 ? 's' : ''})
        </Text>
      </View>

      {renderRatingDistribution()}

      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.writeReviewButton}
          onPress={() => setShowWriteReview(true)}
        >
          <Text style={styles.writeReviewButtonText}>
            {userReview ? 'Edit My Review' : 'Write a Review'}
          </Text>
        </TouchableOpacity>
      </View>

      {userReview && (
        <View style={styles.userReviewContainer}>
          <Text style={styles.userReviewTitle}>Your Review</Text>
          <ReviewCard review={userReview} />
        </View>
      )}

      <Text style={styles.reviewsTitle}>
        Customer Reviews ({reviewStats?.totalReviews || 0})
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#007AFF" />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading reviews...</Text>
      </View>
    );
  }

  return (
    <View style={nested ? styles.nestedContainer : styles.container}>
      {nested ? (
        // Render as simple list when nested inside another scrollable container
        <View>
          {renderHeader()}
          {reviews.slice(0, maxItems).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
          {reviews.length > maxItems && (
            <TouchableOpacity style={styles.seeMoreButton}>
              <Text style={styles.seeMoreText}>
                See {reviews.length - maxItems} more reviews
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        // Render as FlatList when used as standalone component
        <FlatList
          data={reviews}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ReviewCard review={item} />}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        />
      )}

      <WriteReview
        visible={showWriteReview}
        onClose={() => setShowWriteReview(false)}
        productId={productId}
        productName={productName}
        existingReview={userReview ? {
          id: userReview.id,
          rating: userReview.rating,
          comment: userReview.comment
        } : undefined}
        onReviewSubmitted={handleReviewSubmitted}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  nestedContainer: {
    backgroundColor: 'transparent',
  },
  contentContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  overallRating: {
    alignItems: 'center',
    marginBottom: 20,
  },
  ratingNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  totalReviews: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
  distributionContainer: {
    marginBottom: 20,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  distributionRating: {
    fontSize: 14,
    color: '#333333',
    width: 20,
  },
  distributionBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E5E5',
    marginHorizontal: 8,
    borderRadius: 4,
  },
  distributionFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  distributionCount: {
    fontSize: 12,
    color: '#666666',
    width: 30,
    textAlign: 'right',
  },
  actionContainer: {
    marginBottom: 20,
  },
  writeReviewButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  writeReviewButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  userReviewContainer: {
    marginBottom: 20,
  },
  userReviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  reviewsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  seeMoreButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  seeMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

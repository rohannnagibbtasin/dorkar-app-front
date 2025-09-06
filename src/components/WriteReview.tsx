import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { StarRating } from './StarRating';
import apiClient from '../api/client';

interface WriteReviewProps {
  visible: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  existingReview?: {
    id: string;
    rating: number;
    comment?: string;
  };
  onReviewSubmitted: () => void;
}

export const WriteReview: React.FC<WriteReviewProps> = ({
  visible,
  onClose,
  productId,
  productName,
  existingReview,
  onReviewSubmitted,
}) => {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setComment(existingReview.comment || '');
    }
  }, [existingReview]);

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }

    setLoading(true);

    try {
      await apiClient.post('/reviews', {
        productId,
        rating,
        comment: comment.trim() || null,
      });

      Alert.alert(
        'Success',
        existingReview ? 'Your review has been updated!' : 'Your review has been submitted!',
        [
          {
            text: 'OK',
            onPress: () => {
              onReviewSubmitted();
              onClose();
            },
          },
        ]
      );
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to submit review';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingReview) return;

    Alert.alert(
      'Delete Review',
      'Are you sure you want to delete your review?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await apiClient.delete(`/reviews/product/${productId}`);
              Alert.alert(
                'Success',
                'Your review has been deleted!',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      onReviewSubmitted();
                      onClose();
                    },
                  },
                ]
              );
            } catch (error: any) {
              const message = error.response?.data?.message || 'Failed to delete review';
              Alert.alert('Error', message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setRating(existingReview?.rating || 0);
    setComment(existingReview?.comment || '');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <Text style={styles.title}>
                {existingReview ? 'Edit Review' : 'Write a Review'}
              </Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.productName}>{productName}</Text>

            <View style={styles.ratingSection}>
              <Text style={styles.sectionTitle}>Rating *</Text>
              <StarRating
                rating={rating}
                interactive={true}
                onRatingChange={setRating}
                size={32}
              />
              <Text style={styles.ratingText}>
                {rating > 0 ? `${rating} out of 5 stars` : 'Tap to rate'}
              </Text>
            </View>

            <View style={styles.commentSection}>
              <Text style={styles.sectionTitle}>Comment (Optional)</Text>
              <TextInput
                style={styles.commentInput}
                placeholder="Share your experience with this product..."
                value={comment}
                onChangeText={setComment}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
              <Text style={styles.characterCount}>
                {comment.length}/500 characters
              </Text>
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.submitButton]}
                onPress={handleSubmit}
                disabled={loading || rating === 0}
              >
                <Text style={styles.submitButtonText}>
                  {loading ? 'Submitting...' : existingReview ? 'Update' : 'Submit'}
                </Text>
              </TouchableOpacity>
            </View>

            {existingReview && (
              <TouchableOpacity
                style={[styles.button, styles.deleteButton]}
                onPress={handleDelete}
                disabled={loading}
              >
                <Text style={styles.deleteButtonText}>
                  {loading ? 'Deleting...' : 'Delete Review'}
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666666',
  },
  productName: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 20,
  },
  ratingSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  ratingText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
  commentSection: {
    marginBottom: 24,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333333',
    height: 100,
  },
  characterCount: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'right',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#007AFF',
  },
  submitButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    marginTop: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

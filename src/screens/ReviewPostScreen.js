import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';

export default function AmazonStarRating( { navigation }) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');

  const handleStarPress = (starValue) => {
    setRating(starValue);
  };

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert('エラー', '評価を選択してください');
      return;
    }

    Alert.alert('投稿完了', `評価: ${rating}星\nレビュー: ${reviewText || 'なし'}`);
    // 実際の投稿処理（API など）はここに追加
  };

  const getRatingText = (rating) => {
    switch (rating) {
      case 1: return '★ - 満足していません';
      case 2: return '★★ - あまり満足していません';
      case 3: return '★★★ - 普通です';
      case 4: return '★★★★ - 満足しています';
      case 5: return '★★★★★ - とても満足しています';
      default: return '評価を選択してください';
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          style={styles.starButton}
          onPress={() => handleStarPress(i)}
          activeOpacity={0.7}
        >
          <Text style={[styles.star, i <= rating ? styles.starFilled : styles.starEmpty]}>
            {i <= rating ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      );
    }
    return stars;
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>商品レビュー</Text>

        {/* 星評価セクション */}
        <View style={styles.ratingSection}>
          <Text style={styles.sectionTitle}>この商品を評価してください</Text>

          <View style={styles.starsContainer}>
            {renderStars()}
            <Text style={styles.ratingDisplay}>
              {rating > 0 ? `${rating}/5` : ''}
            </Text>
          </View>

          <Text style={styles.ratingText}>
            {getRatingText(rating)}
          </Text>
        </View>

        {/* レビューテキスト入力 */}
        <View style={styles.reviewSection}>
          <Text style={styles.sectionTitle}>レビューを書く</Text>
          <TextInput
            style={styles.textInput}
            placeholder="この商品についてのご感想をお聞かせください..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            value={reviewText}
            onChangeText={setReviewText}
            maxLength={500}
          />
          <Text style={styles.charCount}>
            {reviewText.length}/500文字
          </Text>
        </View>

        {/* 投稿ボタン */}
        <TouchableOpacity
          style={[styles.submitButton, rating === 0 && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={rating === 0}
          activeOpacity={0.8}
        >
          <Text style={[styles.submitButtonText, rating === 0 && styles.submitButtonTextDisabled]}>
            レビューを投稿
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  ratingSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 32,
    marginHorizontal: 2,
  },
  starFilled: {
    color: '#FFD700',
  },
  starEmpty: {
    color: '#ddd',
  },
  ratingDisplay: {
    marginLeft: 12,
    fontSize: 16,
    color: '#666',
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  reviewSection: {
    marginBottom: 24,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#000',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonTextDisabled: {
    color: '#999',
  },
});
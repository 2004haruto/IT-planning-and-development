<<<<<<< HEAD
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
=======
import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

export default function ReviewPostScreen({ style }) {
  return (
    <View style={[styles.container, style]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Image source={require('../../assets/icon.png')} style={styles.topImage} />
        <View style={styles.content}>
          <Image source={require('../../assets/icon.png')} style={styles.iconLeft} />
          <Text style={styles.title}>レビュー投稿</Text>
        </View>
      </View>

      {/* Input Section */}
      <View style={styles.input}>
        <Text style={styles.title2}>レビュー内容</Text>
        <View style={styles.textField}>
          <Text style={styles.text}>あなたのレビューをここに記入してください...</Text>
        </View>
        <Text style={styles.info}>最大500文字</Text>
      </View>

      {/* Rating Selection */}
      <View style={styles.selection}>
        <Text style={styles.title2}>評価を選択</Text>
        <View style={styles.buttonRow}>
          {['⭐️⭐️⭐️⭐️⭐️', '⭐️⭐️⭐️⭐️', '⭐️⭐️⭐️', '⭐️⭐️', '⭐️'].map((stars, index) => (
            <View style={index < 2 ? styles.chip : styles.chip2} key={index}>
              <Text style={styles.text2}>{stars}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.info}>星の数で評価してください</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondary}>
          <Text style={styles.title3}>キャンセル</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primary}>
          <Text style={styles.title4}>投稿する</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {['🏠 ホーム', '🔍 検索', '✉️ メッセージ', '⚙️ 設定'].map((label, index) => {
          const [icon, title] = label.split(' ');
          return (
            <View style={styles.tab} key={index}>
              <Text style={styles.icon}>{icon}</Text>
              <Text style={styles.title5}>{title}</Text>
            </View>
          );
        })}
>>>>>>> 694b74798a53b21eaa2e74027b5b0c99f9ebd761
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
<<<<<<< HEAD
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
=======
    backgroundColor: '#ffffff',
    paddingBottom: 62,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  topBar: {
    width: '100%',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  topImage: {
    width: '100%',
    height: 24,
    resizeMode: 'contain',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  iconLeft: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 20,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  input: {
    paddingHorizontal: 12,
    width: '100%',
    gap: 4,
  },
  title2: {
    fontSize: 14,
    fontWeight: '500',
  },
  textField: {
    borderColor: 'rgba(0,0,0,0.1)',
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginTop: 4,
  },
  text: {
    color: 'rgba(0,0,0,0.5)',
    fontSize: 14,
  },
  info: {
    fontSize: 12,
    color: 'rgba(0,0,0,0.5)',
    marginTop: 4,
  },
  selection: {
    paddingHorizontal: 12,
    width: '100%',
    gap: 4,
  },
  chip: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip2: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
    padding: 8,
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text2: {
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    width: '100%',
  },
  secondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  title3: {
    fontSize: 16,
    fontWeight: '500',
  },
  primary: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  title4: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    padding: 4,
  },
  icon: {
    fontSize: 20,
  },
  title5: {
    fontSize: 10,
  },
});
>>>>>>> 694b74798a53b21eaa2e74027b5b0c99f9ebd761

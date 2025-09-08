import React, { useState, useContext } from 'react';
import { UserContext } from "../context/UserContext";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { API_BASE_URL } from "@env";

const navTabs = [
  { icon: '🏠', title: 'ホーム' },
  { icon: '❤️', title: 'お気に入り' },
  { icon: '🗺️', title: 'マップ' },
  { icon: '🧭', title: 'クエスト' },
  { icon: '⚙️', title: '設定' },
];

export default function ReviewPostScreen({ style, navigation, route }) {
  const { user } = useContext(UserContext);
  const [review, setReview] = useState('');
  const [rating, setRating] = useState(null);

  // ← ここでシーン名とスポット名も受け取る
  const { photo, title, scene, spotTitle } = route.params || {};

  const handleSubmit = async () => {
    if (!review || !rating || !photo) {
      Alert.alert('すべての項目を入力してください');
      return;
    }

    const user_id = user?.user_id;
    if (!user_id) {
      Alert.alert('ユーザー情報が取得できませんでした');
      return;
    }

    const formData = new FormData();
    formData.append('user_id', user_id);
    formData.append('title', title);          // 作品タイトル（口コミのキー）
    formData.append('content', review);
    formData.append('score', rating);
    formData.append('photos', {
      uri: photo.uri,
      name: 'review.jpg',
      type: 'image/jpeg',
    });

    try {
      const response = await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        body: formData,
      });
      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { Alert.alert('サーバーレスポンスエラー', text); return; }

      if (response.ok) {
        // ★ 投稿成功時に、選んだシーン名/スポット名で履歴追加
        try {
          await fetch(`${API_BASE_URL}/questHistory/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id,
              spot_title: spotTitle || '不明なスポット', // ← スポット名
              scene: scene || 'シーン未設定',             // ← シーン名
              status: 'submitted',
            }),
          });
        } catch (e) {
          console.warn('履歴追加に失敗:', e);
        }

        Alert.alert('投稿が完了しました！');
        navigation.navigate('Main', { screen: 'HomeTab' });
      } else {
        Alert.alert('投稿エラー', data.error || 'サーバーエラー');
      }
    } catch (e) {
      Alert.alert('通信エラー', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={[styles.container, style]}>
            <View style={styles.topBar}>
              <View style={styles.content}>
                <Text style={styles.title}>レビュー投稿</Text>
              </View>
            </View>

            {photo && (
              <Image
                source={{ uri: photo.uri }}
                style={{ width: '100%', height: 200, borderRadius: 10, marginBottom: 16 }}
              />
            )}

            <View style={styles.input}>
              <Text style={styles.title2}>レビュー内容</Text>
              <TextInput
                style={styles.textField}
                multiline
                numberOfLines={5}
                maxLength={500}
                placeholder="あなたのレビューをここに記入してください..."
                value={review}
                onChangeText={setReview}
              />
              <Text style={styles.info}>{review.length}/500文字</Text>
            </View>

            <View style={styles.selection}>
              <Text style={styles.title2}>評価を選択</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
                {[1, 2, 3, 4, 5].map(star => (
                  <TouchableOpacity
                    key={star}
                    style={[styles.chip, rating === star && styles.chipSelected]}
                    onPress={() => setRating(star)}
                  >
                    <Text style={[styles.text2, rating === star && styles.textSelected]}>{'⭐️'.repeat(star)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.info}>星の数で評価してください（1〜5）</Text>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.secondary} onPress={() => navigation.goBack()}>
                <Text style={styles.title3}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primary} onPress={handleSubmit}>
                <Text style={styles.title4}>投稿する</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.bottomNav}>
        {navTabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              if (tab.title === 'ホーム') navigation.navigate('Main', { screen: 'HomeTab' });
              else if (tab.title === 'マップ') navigation.navigate('Main', { screen: 'MapTab' });
              else if (tab.title === 'クエスト') navigation.navigate('Main', { screen: 'QuestTab' });
              else if (tab.title === 'お気に入り') navigation.navigate('Main', { screen: 'FavoriteTab' });
              else if (tab.title === '設定') navigation.navigate('Main', { screen: 'ProfileTab' });
            }}
            style={styles.tab}
          >
            <Text style={styles.icon}>{tab.icon}</Text>
            <Text style={styles.tabTitle}>{tab.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    backgroundColor: '#ffffff',
    flex: 1,
    paddingBottom: 80, // bottom nav height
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
    paddingHorizontal: 16,
    paddingTop: 16,
    width: '100%',
    gap: 4,
  },
  title2: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  textField: {
    borderColor: 'rgba(0,0,0,0.1)',
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    textAlignVertical: 'top',
  },
  info: {
    fontSize: 12,
    color: 'rgba(0,0,0,0.5)',
    marginTop: 4,
  },
  selection: {
    paddingHorizontal: 16,
    paddingTop: 24,
    width: '100%',
    gap: 4,
  },
  scrollRow: {
    flexDirection: 'row',
    paddingVertical: 4,
    gap: 8,
    paddingHorizontal: 4,
  },
  chip: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: '#000',
  },
  text2: {
    fontSize: 14,
    color: '#000',
  },
  textSelected: {
    color: '#fff',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 24,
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
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 25 : 24,
    borderTopWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  tab: {
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  tabTitle: {
    fontSize: 12,
    marginTop: 4,
  },
});

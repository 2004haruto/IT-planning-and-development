import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { API_BASE_URL } from '@env'; // ← .env に REACT_NATIVE_API_BASE_URL を定義しておく

export default function QuestScreen({ navigation }) {
  const route = useRoute();
  const { spotName } = route.params || {};
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!spotName) return;
    const fetchQuests = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/generate-quests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ spotName }),
        });
        const data = await res.json();
        if (Array.isArray(data.quests)) {
          setQuests(data.quests);
        } else {
          console.warn('⚠️ クエストデータ形式が不正:', data);
        }
      } catch (err) {
        console.error('❌ クエスト取得失敗:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuests();
  }, [spotName]);

  const handleStartQuest = () => {
    // 必要ならクエスト状態の保存などをここに追加
    console.log('🚀 クエスト開始:', spotName);
    navigation.navigate('ReviewPostScreen');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{spotName}に基づくクエスト</Text>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : (
          quests.map((quest, index) => (
            <View key={index} style={styles.card}>
              <View style={styles.textContent}>
                <Text style={styles.cardTitle}>{quest.title}</Text>
                <Text style={styles.cardSubtitle}>{quest.description}</Text>
                <Text style={styles.cardSubtitle}>🎯 条件: {quest.condition}</Text>
                <Text style={styles.cardSubtitle}>🎁 報酬: {quest.reward}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.buttonWrapper}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleStartQuest}>
          <Text style={styles.primaryText}>クエストを開始</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', flex: 1 },
  section: { paddingHorizontal: 12, marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '500', marginBottom: 8 },
  card: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
  },
  textContent: { padding: 8 },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardSubtitle: { fontSize: 14, color: '#555', marginTop: 4 },
  buttonWrapper: { padding: 16 },
  primaryButton: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  primaryText: { fontSize: 16, color: '#fff' },
});

import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Image
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { API_BASE_URL } from '@env';
import { UserContext } from "../context/UserContext";

export default function QuestScreen({ navigation }) {
  const { user } = useContext(UserContext);
  const route = useRoute();
  const { spot, title } = route.params || {};

  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limitReached, setLimitReached] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchQuests = async () => {
      const lat =
        spot?.latitude ??
        spot?.location?.latitude ??
        spot?.place?.latitude;

      const lng =
        spot?.longitude ??
        spot?.location?.longitude ??
        spot?.place?.longitude;

      if (!spot?.title || lat == null || lng == null) {
        console.warn('⚠️ 不正なspotデータ:', spot);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/quest`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user?.user_id,
            spot_title: spot.title,
            latitude: lat,
            longitude: lng,
            scene: spot.scene
          })
        });

        if (!res.ok) {
          const errJson = await res.json();
          if (res.status === 429) {
            setLimitReached(true);
          } else {
            setErrorMessage(errJson.error || 'クエスト取得エラー');
          }
          setQuests([]);
          return;
        }

        const json = await res.json();
        const questArray = Array.isArray(json) ? json : json.spots;

        if (Array.isArray(questArray)) {
          setQuests(questArray);
        } else {
          setErrorMessage('API応答が配列ではありません');
          setQuests([]);
        }
      } catch (err) {
        setErrorMessage('通信エラー: ' + err.message);
        setQuests([]);
      } finally {
        setLoading(false);
      }
    };
    fetchQuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>スポットに基づくクエスト</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
        ) : quests.length > 0 ? (
          <View style={styles.cardRow}>
            {quests.map((quest, index) => (
              <View key={index} style={styles.card}>
                <View style={styles.imageContainer}>
                  {quest.image_url ? (
                    <Image
                      source={{ uri: quest.image_url }}
                      style={styles.image}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text style={styles.imageTitle}>{quest.title}</Text>
                    </View>
                  )}
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>報酬: スタンプ{index + 1}個</Text>
                  </View>
                </View>
                <View style={styles.textContent}>
                  <Text style={styles.cardTitle}>{quest.title}</Text>
                  <Text style={styles.cardSubtitle}>進行状況: 0/1</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ textAlign: 'center', marginTop: 16, color: 'gray' }}>
            {errorMessage ? errorMessage : 'クエストが見つかりませんでした'}
          </Text>
        )}
      </View>

      {/* クエスト開始ボタンエリア */}
      <View style={styles.buttonWrapper}>
        {limitReached ? (
          <Text style={{
            color: 'red',
            fontWeight: 'bold',
            textAlign: 'center',
            marginVertical: 16
          }}>
            {errorMessage || '本日のクエスト投稿上限に達しています'}
          </Text>
        ) : (
          <TouchableOpacity
            style={[styles.primaryButton, (quests.length === 0 || loading) && { opacity: 0.5 }]}
            onPress={() => navigation.navigate('QuestPlayScreen', {
              quest: quests[0],
              title,
            })}
            disabled={quests.length === 0 || loading}
          >
            <Text style={styles.primaryText}>クエストを開始</Text>
          </TouchableOpacity>
        )}
      </View>

      {!loading && quests.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>クエストの詳細</Text>
          {quests.map((quest, idx) => (
            <View key={idx} style={styles.questItem}>
              <View style={styles.iconFrame}>
                <Text style={styles.iconText}>{quest.icon || '📍'}</Text>
              </View>
              <View style={styles.questTextWrapper}>
                <Text style={styles.questTitle}>{quest.title}</Text>
                <Text style={styles.questTask}>{quest.task}</Text>
              </View>
              <Text style={styles.questProgress}>進捗: 0/1</Text>
            </View>
          ))}
        </View>
      )}

      {!loading && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>進行状況</Text>
          <View style={styles.cardRow}>
            {[['達成済み', 0], ['未達成', quests.length]].map(([label, count], i) => (
              <View key={i} style={styles.metricCard}>
                <Text style={styles.metricTitle}>{label}</Text>
                <Text style={styles.metricValue}>{count}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.bottomNav}>
        {navTabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              const routeMap = {
                'ホーム': 'Home',
                'お気に入り': 'FavoriteSpotScreen',
                'マップ': 'SpotMapScreen',
                'クエスト': 'QuestScreen',
                '設定': 'Profile',
              };
              navigation.navigate(routeMap[tab.title]);
            }}
            style={styles.tab}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={styles.tabText}>{tab.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const navTabs = [
  { icon: '🏠', title: 'ホーム' },
  { icon: '❤️', title: 'お気に入り' },
  { icon: '🗺️', title: 'マップ' },
  { icon: '🧭', title: 'クエスト' },
  { icon: '⚙️', title: '設定' },
];

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', flex: 1 },
  section: { paddingHorizontal: 12, marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '500', marginBottom: 8 },
  cardRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, flex: 1, minWidth: '48%' },
  imageContainer: { height: 140 },
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  imagePlaceholder: {
    backgroundColor: '#eee',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  imageTitle: { fontSize: 12, textAlign: 'center' },
  tag: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#eee',
    borderTopLeftRadius: 6,
    borderBottomRightRadius: 6,
    padding: 4
  },
  tagText: { fontSize: 12, fontWeight: '500' },
  textContent: { padding: 8 },
  cardTitle: { fontSize: 12 },
  cardSubtitle: { fontSize: 16, fontWeight: '500' },
  questItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12
  },
  iconFrame: {
    backgroundColor: '#eee',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center'
  },
  iconText: { fontSize: 20 },
  questTextWrapper: { flex: 1, paddingLeft: 8 },
  questTitle: { fontSize: 14 },
  questTask: { fontSize: 12, color: 'gray' },
  questProgress: { fontSize: 14, fontWeight: '500' },
  buttonWrapper: {
    paddingHorizontal: 12,
    gap: 8,
    marginTop: 16
  },
  primaryButton: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center'
  },
  primaryText: { fontSize: 16, color: '#fff' },
  metricCard: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    flex: 1,
    minWidth: '48%',
    marginBottom: 8
  },
  metricTitle: { fontSize: 14, color: 'gray' },
  metricValue: { fontSize: 20, fontWeight: '500' },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 25 : 24,
    borderTopWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  tab: { alignItems: 'center' },
  tabIcon: { fontSize: 20 },
  tabText: { fontSize: 12, marginTop: 4 },
});

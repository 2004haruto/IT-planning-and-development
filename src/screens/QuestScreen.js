import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  TouchableOpacity
} from 'react-native';
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from '@env';

export default function QuestScreen({ navigation }) {
  const { user } = useContext(UserContext);

  const [stamp, setStamp] = useState(0);
  const [questHistory, setQuestHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.user_id) return;

    setLoading(true);

    fetch(`${API_BASE_URL}/questHistory/user/${user.user_id}/quest_profile`)
      .then(res => res.json())
      .then(data => {
        setStamp(data.stamp || 0);
        setQuestHistory(data.quest_history || []);
      })
      .catch(() => {
        setStamp(0);
        setQuestHistory([]);
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>保有スタンプ数</Text>
        <Text style={styles.stampValue}>{stamp}個</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>クエスト履歴</Text>
        {loading ? (
          <ActivityIndicator size="small" />
        ) : questHistory.length === 0 ? (
          <Text style={{ color: 'gray' }}>まだクエスト履歴がありません</Text>
        ) : (
          questHistory.map((item, i) => (
            <View key={i} style={styles.questHistoryItem}>
              <Text style={styles.questTitle}>スポット: {item.spot_title}</Text>
              <Text style={styles.questScene}>シーン: {item.scene}</Text>
              <Text style={styles.questDate}>達成日: {formatDate(item.started_at)}</Text>
            </View>
          ))
        )}
      </View>

      {/* --- ここからボトムバー --- */}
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
      {/* --- ボトムバーここまで --- */}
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

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = ('0' + (d.getMonth() + 1)).slice(-2);
  const day = ('0' + d.getDate()).slice(-2);
  return `${y}/${m}/${day}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  stampValue: { fontSize: 32, fontWeight: 'bold', color: '#e09' },
  questHistoryItem: { marginBottom: 16, padding: 8, backgroundColor: '#f7f7f7', borderRadius: 6 },
  questTitle: { fontSize: 15, fontWeight: '500' },
  questScene: { fontSize: 14, color: '#444' },
  questDate: { fontSize: 13, color: '#888' },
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

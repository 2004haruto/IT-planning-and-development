import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';

export default function QuestScreen({ navigation }) {
  const route = useRoute();
  const { movieTitle } = route.params || {};

  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!movieTitle) return;
    const fetchQuests = async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://your-api-url.com/api/movies/generate-quests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ movieTitle }),
        });
        const data = await res.json();
        setQuests(data.quests || []);
      } catch (err) {
        console.error('❌ クエスト取得失敗:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuests();
  }, [movieTitle]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={{ flex: 1 }}>
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* タブ */}
          <View style={styles.tabGroup}>
            {[
              { icon: '✅', label: '達成済み' },
              { icon: '❌', label: '未達成' },
              { icon: '🏆', label: 'スタンプ' },
            ].map((item, index) => (
              <View key={index} style={styles.tab}>
                <View style={styles.tabIconWrapper}>
                  <Text style={styles.icon}>{item.icon}</Text>
                </View>
                <Text style={styles.tabLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* ヘッダー */}
          <View style={styles.topBar}>
            <View style={styles.topBarContent}>
              <Image source={require('../assets/top0.png')} style={styles.iconLeft} />
              <Text style={styles.topTitle}>クエスト & スタンプ</Text>
            </View>
          </View>

          {/* AIクエスト */}
          {movieTitle && (
            <View style={styles.section}>
              <Text style={styles.aiQuestTitle}>🎬 {movieTitle} の特別クエスト</Text>
              {loading ? (
                <ActivityIndicator size="small" />
              ) : (
                quests.map((q, i) => (
                  <View key={i} style={styles.aiQuestCard}>
                    <Text style={styles.aiQuestCardTitle}>🧩 {q.title}</Text>
                    <Text style={styles.aiQuestCardText}>📍 {q.description}</Text>
                    <Text style={styles.aiQuestCardText}>🎯 条件：{q.condition}</Text>
                    <Text style={styles.aiQuestCardText}>🎁 報酬：{q.reward}</Text>
                  </View>
                ))
              )}
            </View>
          )}

          {/* 進行状況 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>進行状況</Text>
            <Text style={styles.sectionSubtitle}>達成率</Text>
            <View style={styles.metricsRow}>
              {[
                { label: '総クエスト数', data: '20' },
                { label: '達成クエスト数', data: '15', change: '+5' },
                { label: '達成率', data: '75%' },
              ].map((item, index) => (
                <View key={index} style={styles.metricBox}>
                  <Text style={styles.metricLabel}>{item.label}</Text>
                  <Text style={styles.metricData}>{item.data}</Text>
                  {item.change && <Text style={styles.metricChange}>{item.change}</Text>}
                </View>
              ))}
            </View>
          </View>

          {/* 手動クエスト一覧 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>クエスト一覧</Text>
            <Text style={styles.sectionSubtitle}>達成済み</Text>
            {[
              { title: 'クエスト1', status: '✅', date: '2023/09/15' },
              { title: 'クエスト2', status: '✅', date: '2023/09/20' },
              { title: 'クエスト3', status: '❌', date: '未達成' },
            ].map((item, index) => (
              <View key={index} style={styles.questItem}>
                <View style={styles.questIconWrapper}>
                  <Text style={styles.questIcon}>{item.status}</Text>
                </View>
                <View style={styles.questTextWrapper}>
                  <Text style={styles.questTitle}>{item.title}</Text>
                  <Text style={styles.questDate}>{item.date}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* スタンプ一覧 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>デジタルスタンプ一覧</Text>
            <View style={styles.stampRow}>
              {[
                { title: 'スタンプ1', tag: '特別', name: 'スタンプA', date: '2023/09/16' },
                { title: 'スタンプ2', tag: 'レア', name: 'スタンプB', date: '2023/09/22' },
                { title: 'スタンプ3', tag: '通常', name: 'スタンプC', date: '2023/10/10' },
              ].map((item, index) => (
                <View key={index} style={styles.stampCard}>
                  <View style={styles.stampImage}>
                    <Text style={styles.stampTitle}>{item.title}</Text>
                    <View style={styles.stampTag}><Text>{item.tag}</Text></View>
                  </View>
                  <View style={styles.stampTextContent}>
                    <Text>{item.name}</Text>
                    <Text style={styles.stampDate}>獲得日: {item.date}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* ナビゲーション */}
        <View style={styles.bottomNav}>
          {navTabs.map((tab, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                if (tab.title === "ホーム") navigation.navigate("Home");
                else if (tab.title === "マップ") navigation.navigate("SpotMapScreen");
                else if (tab.title === "クエスト") navigation.navigate("QuestScreen");
                else if (tab.title === "お気に入り") navigation.navigate("FavoriteSpotScreen");
                else if (tab.title === "設定") navigation.navigate("SettingScreen");
              }}
              style={styles.navItem}
            >
              <Text style={styles.icon}>{tab.icon}</Text>
              <Text style={styles.navLabel}>{tab.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const navTabs = [
  { icon: "🏠", title: "ホーム" },
  { icon: "❤️", title: "お気に入り" },
  { icon: "🗺️", title: "マップ" },
  { icon: "🧭", title: "クエスト" },
  { icon: "⚙️", title: "設定" },
];

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, backgroundColor: '#fff' },
  tabGroup: { flexDirection: 'row', padding: 12, gap: 8 },
  tab: { flex: 1, alignItems: 'center', padding: 4, borderRadius: 6, borderWidth: 1, borderColor: '#ccc' },
  tabIconWrapper: { backgroundColor: '#eee', borderRadius: 24, width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 24 },
  tabLabel: { fontSize: 10, marginTop: 4 },
  topBar: { backgroundColor: '#fff', elevation: 3 },
  topBarContent: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  iconLeft: { width: 24, height: 24, marginRight: 8 },
  topTitle: { fontSize: 20, fontWeight: '500' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '500' },
  sectionSubtitle: { fontSize: 12, color: '#666', marginBottom: 8 },
  aiQuestTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#007aff' },
  aiQuestCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  aiQuestCardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  aiQuestCardText: { fontSize: 13, color: '#333', marginTop: 2 },
  metricsRow: { flexDirection: 'row', gap: 8 },
  metricBox: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 14,
    width: 100,
    backgroundColor: '#fefefe',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  metricLabel: { fontSize: 12, color: '#666' },
  metricData: { fontSize: 20, fontWeight: '500' },
  metricChange: { fontSize: 14 },
  questItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  questIconWrapper: { backgroundColor: '#eee', borderRadius: 16, width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  questIcon: { fontSize: 20 },
  questTextWrapper: { marginLeft: 12, flex: 1 },
  questTitle: { fontSize: 14 },
  questDate: { fontSize: 12, color: '#666' },
  stampRow: { flexDirection: 'row', gap: 8 },
  stampCard: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, width: 150 },
  stampImage: { backgroundColor: '#eee', height: 100, justifyContent: 'center', alignItems: 'center' },
  stampTitle: { fontSize: 12 },
  stampTag: { backgroundColor: '#ddd', padding: 4, position: 'absolute', top: 0, left: 0 },
  stampTextContent: { padding: 8 },
  stampDate: { fontSize: 12, color: '#666' },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 1 : 24,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
  },
  navItem: { alignItems: 'center' },
  navLabel: { fontSize: 10, marginTop: 4 },
});

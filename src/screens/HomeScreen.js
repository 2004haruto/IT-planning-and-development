import React, { useContext, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { UserContext } from "../context/UserContext";

export default function SceneWalkApp({ navigation }) {
  const { user } = useContext(UserContext);

  useEffect(() => {
    console.log("SceneWalkApp の user 情報:", user);
  }, [user]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Image source={require("../assets/top0.png")} style={styles.logo} />
          <Text style={styles.appTitle}>SceneWalk</Text>
        </View>

        {/* Search Section */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>場所を検索</Text>
          <TouchableOpacity onPress={() => navigation.navigate('LocationList')}>
            <View style={styles.input}>
              <Text style={{ color: '#888' }}>映画やアニメのタイトルを入力</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.subText}>お気に入りの作品を見つけよう！</Text>
        </View>

        {/* User Info */}
        <View style={styles.userSection}>
          <View style={styles.avatar} />
          <View>
            <Text style={styles.username}>
              {user && user.nickname ? user.nickname : 'ゲスト'}
            </Text>
            <Text style={styles.loginStatus}>
              {user && user.nickname ? 'ログイン中' : '未ログイン'}
            </Text>
          </View>
        </View>

        {/* AI Recommendations */}
        <Text style={styles.sectionTitle}>AIによるおすすめスポット</Text>
        <ScrollView horizontal style={styles.cardRow}>
          {recommendCards.map((card, i) => (
            <View key={i} style={styles.card}>
              <View style={styles.imageContainer}>
                <Text style={styles.imageTitle}>{card.title}</Text>
                <Text style={styles.tag}>おすすめ</Text>
              </View>
              <Text style={styles.cardTitle}>{card.place}</Text>
              <Text style={styles.cardSubtitle}>{card.description}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Special Spots */}
        <Text style={styles.sectionTitle}>特集スポット</Text>
        {specialCards.map((card, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.imageContainer}>
              <Text style={styles.imageTitle}>{card.title}</Text>
              <Text style={styles.tag}>注目</Text>
            </View>
            <Text style={styles.cardTitle}>{card.place}</Text>
            <Text style={styles.cardSubtitle}>{card.description}</Text>
          </View>
        ))}

        {/* Recent Visits */}
        <Text style={styles.sectionTitle}>最近の訪問スポット</Text>
        {recentSpots.map((spot, i) => (
          <View key={i} style={styles.recentItem}>
            <Text style={styles.icon}>{spot.icon}</Text>
            <View>
              <Text style={styles.cardTitle}>{spot.place}</Text>
              <Text style={styles.cardSubtitle}>{spot.title}</Text>
            </View>
            <Text style={styles.visitors}>訪問者: {spot.visitors}</Text>
          </View>
        ))}

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          {navTabs.map((tab, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                if (tab.title === 'マップ') {
                  navigation.navigate('SpotMapScreen');
                } else if (tab.title === 'クエスト') {
                  navigation.navigate('QuestScreen');
                } else if (tab.title === 'お気に入り') {
                  navigation.navigate('FavoriteSpotScreen');
                }
              }}
              style={styles.tab}
            >
              <Text style={styles.icon}>{tab.icon}</Text>
              <Text style={styles.tabTitle}>{tab.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const recommendCards = [
  { title: "美しい海の景色", place: "海辺の聖地", description: "映画『海とともに』のロケ地" },
  { title: "山の景色", place: "山の聖地", description: "アニメ『山の冒険』のロケ地" },
];

const specialCards = [
  { title: "都市の夜景", place: "夜景スポット", description: "映画『夜の美しさ』のロケ地" },
  { title: "歴史的な建物", place: "古い町の聖地", description: "アニメ『古き良き町』のロケ地" },
];

const recentSpots = [
  { icon: "🏞️", place: "伝説の山", title: "アニメ『山の伝説』", visitors: 150 },
  { icon: "📍", place: "都会の隠れ家", title: "映画『都会の物語』", visitors: 300 },
];

const navTabs = [
  { icon: "🏠", title: "ホーム" },
  { icon: "❤️", title: "お気に入り" },
  { icon: "🗺️", title: "マップ" },
  { icon: "🧩", title: "クエスト" },
  { icon: "⚙️", title: "設定" },
];

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  container: { flex: 1, backgroundColor: "#fff" },
  topBar: { flexDirection: "row", alignItems: "center", padding: 16 },
  logo: { width: 24, height: 24, marginRight: 8 },
  appTitle: { fontSize: 20, fontWeight: "bold" },
  inputSection: { padding: 16 },
  label: { fontSize: 16, fontWeight: "bold" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 8, marginVertical: 8, borderRadius: 6 },
  subText: { color: "#888" },
  userSection: { flexDirection: "row", alignItems: "center", padding: 16 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#ccc", marginRight: 12 },
  username: { fontSize: 16 },
  loginStatus: { fontSize: 12, color: "gray" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginLeft: 16, marginTop: 16 },
  cardRow: { flexDirection: "row", paddingHorizontal: 16 },
  card: { backgroundColor: "#f9f9f9", padding: 12, borderRadius: 8, marginRight: 12, marginTop: 8 },
  imageContainer: { height: 100, backgroundColor: "#ddd", justifyContent: "center", alignItems: "center" },
  imageTitle: { fontWeight: "bold" },
  tag: { marginTop: 4, backgroundColor: "#ccc", paddingHorizontal: 8, borderRadius: 4 },
  cardTitle: { marginTop: 8, fontWeight: "bold" },
  cardSubtitle: { color: "#666" },
  recentItem: { flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderColor: "#eee" },
  icon: { fontSize: 20, marginRight: 12 },
  visitors: { marginLeft: "auto", color: "#888" },
  bottomNav: { flexDirection: "row", justifyContent: "space-around", padding: 12, borderTopWidth: 1, borderColor: "#eee" },
  tab: { alignItems: "center" },
  tabTitle: { fontSize: 12, marginTop: 4 },
});

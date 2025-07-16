import React, { useContext, useEffect, useState } from "react";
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "@env";

export default function SceneWalkApp({ navigation }) {
  const { user } = useContext(UserContext);
  const genre = user?.genre?.trim() || "人気の映画・アニメ";
  const [specialCards, setSpecialCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSpecialSpots = async () => {
      try {
        const cached = await AsyncStorage.getItem("cachedSpecialSpots");
        if (cached) {
          setSpecialCards(JSON.parse(cached));
          setIsLoading(false);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/special_spots`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_interest: genre }),
        });

        const data = await response.json();
        const spots = Array.isArray(data.spots) ? data.spots : [];
        setSpecialCards(spots);
        await AsyncStorage.setItem("cachedSpecialSpots", JSON.stringify(spots));
      } catch (error) {
        console.error("特集スポット取得エラー:", error);
        setSpecialCards([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSpecialSpots();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.topBar}>
          <Text style={styles.appTitle}>SceneWalk</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.label}>場所を検索</Text>
          <TouchableOpacity onPress={() => navigation.navigate("LocationList")}>
            <View style={styles.input}>
              <Text style={{ color: "#888" }}>映画やアニメのタイトルを入力</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.subText}>お気に入りの作品を見つけよう！</Text>
        </View>

        <View style={styles.userSection}>
        {/* アイコン画像がある場合はImageで表示、なければグレー丸 */}
        {user && user.icon ? (
          <Image
            source={{ uri: `data:image/jpeg;base64,${user.icon}` }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatar} />
        )}
          <View>
            <Text style={styles.username}>
              {user && user.nickname ? user.nickname : "ゲスト"}
            </Text>
            <Text style={styles.loginStatus}>
              {user && user.nickname ? "ログイン中" : "未ログイン"}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>特集スポット</Text>
        {isLoading ? (
          <Text style={styles.loadingText}>特集スポット作成中...</Text>
        ) : specialCards.length > 0 ? (
          specialCards.map((card, i) => (
            <TouchableOpacity
              key={i}
              style={styles.card}
              onPress={() =>
                navigation.navigate("LocationList", {
                  keyword: card.title,
                })
              }
            >
              <Image
                source={{ uri: `${card.image_url}?auto=format&fit=crop&w=800&q=80` }}
                style={styles.cardImage}
              />
              <Text style={styles.imageTitle}>{card.title}</Text>
              <Text style={styles.cardTitle}>
                {card.place.prefecture} {card.place.city}
              </Text>
              <Text style={styles.cardSubtitle}>{card.scene}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.loadingText}>特集スポットが見つかりませんでした</Text>
        )}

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
      </ScrollView>

      <View style={styles.bottomNav}>
        {navTabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              if (tab.title === "ホーム") navigation.navigate("Home");
              else if (tab.title === "マップ") navigation.navigate("SpotMapScreen");
              else if (tab.title === "クエスト") navigation.navigate("QuestScreen");
              else if (tab.title === "お気に入り") navigation.navigate("FavoriteSpotScreen");
              else if (tab.title === "設定") navigation.navigate("Profile");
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

const recentSpots = [
  { icon: "🗾", place: "伝説の山", title: "アニメ『山の伝説』", visitors: 150 },
  { icon: "📍", place: "都会の隠れ家", title: "映画『都会の物語』", visitors: 300 },
];

const navTabs = [
  { icon: "🏠", title: "ホーム" },
  { icon: "❤️", title: "お気に入り" },
  { icon: "🗺️", title: "マップ" },
  { icon: "🧭", title: "クエスト" },
  { icon: "⚙️", title: "設定" },
];

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "android" ? 30 : 0,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  inputSection: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginVertical: 8,
    borderRadius: 6,
  },
  subText: {
    color: "#888",
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ccc",
    marginRight: 12,
  },
  username: {
    fontSize: 16,
  },
  loginStatus: {
    fontSize: 12,
    color: "gray",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 16,
    marginTop: 16,
  },
  card: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    marginTop: 8,
  },
  cardImage: {
    width: "100%",
    height: 160,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  imageTitle: {
    marginTop: 8,
    fontWeight: "bold",
  },
  cardTitle: {
    marginTop: 4,
    fontWeight: "bold",
  },
  cardSubtitle: {
    color: "#666",
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  icon: {
    fontSize: 20,
    marginRight: 12,
  },
  visitors: {
    marginLeft: "auto",
    color: "#888",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 1 : 24,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  tab: {
    alignItems: "center",
  },
  tabTitle: {
    fontSize: 12,
    marginTop: 4,
  },
  loadingText: {
    textAlign: "center",
    color: "#888",
    marginVertical: 12,
  },
});

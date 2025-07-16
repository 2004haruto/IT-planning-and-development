import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
} from "react-native";
import { API_BASE_URL } from "@env";
import { UserContext } from "../context/UserContext";

export default function FavoriteSpotsScreen({ navigation }) {
  const { user } = useContext(UserContext);
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/favorites/${user.user_id}`);
         console.log("取得したお気に入り:", data); 
        const data = await res.json();
        setSpots(data);
      } catch (error) {
        console.error("お気に入り取得失敗:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.title}>お気に入りスポット</Text>
      </View>

      {/* Section Title */}
      <Text style={styles.sectionTitle}>登録したお気に入りスポット</Text>

      {/* Cards */}
      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <ScrollView horizontal style={styles.cardRow} showsHorizontalScrollIndicator={false}>
          {spots.map((spot, index) => (
            <View key={index} style={styles.card}>
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: `https://image.tmdb.org/t/p/w500${spot.poster_path}` }}
                  style={styles.image}
                  resizeMode="cover"
                />
                <View style={styles.tag}>
                  <Text style={styles.tagText}>お気に入り</Text>
                </View>
              </View>
              <View style={styles.textContent}>
                <Text style={styles.place}>{spot.title}</Text>
                <Text style={styles.subtitle}>
                  {spot.release_date ? spot.release_date.split("T")[0] : "公開日不明"}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Bottom Navigation */}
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
    </View>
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
  container: { flex: 1, backgroundColor: "#fff" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: { fontSize: 20, fontWeight: "bold", flex: 1 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    paddingHorizontal: 16,
    marginTop: 16,
  },
  cardRow: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  card: {
    width: 150,
    height: 220,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
    marginRight: 12,
    backgroundColor: "#fff",
  },
  imageContainer: {
    height: 120,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  tag: {
    position: "absolute",
    top: 4,
    left: 4,
    backgroundColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: { fontSize: 10, fontWeight: "bold" },
  textContent: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  place: { fontSize: 12, color: "#000" },
  subtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 30 : 24,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  tab: {
    alignItems: "center",
  },
  icon: {
    fontSize: 20,
  },
  tabTitle: {
    fontSize: 12,
    marginTop: 4,
  },
});

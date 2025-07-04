import React, { useEffect, useState, useCallback } from "react";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import React, { useContext, useEffect, useState } from "react";
import { useRoute } from "@react-navigation/native";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { API_BASE_URL } from "@env";
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "@env";

export default function LocationSpotScreen({ navigation }) {
  const route = useRoute();
  const { movie, specialSpots = [], spot_id } = route.params || {};
  const [reviews, setReviews] = useState([]);

  console.log("spot_id:", spot_id);

  useFocusEffect(
    useCallback(() => {
      const fetchReviews = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/reviews/${spot_id}`);
          const data = await res.json();
          setReviews(data);
        } catch (err) {
          console.error("口コミ取得エラー:", err);
        }
      };
      if (spot_id) fetchReviews();
    }, [spot_id])
  );
  const { user } = useContext(UserContext);
  const { movie, specialSpots = [] } = route.params || {};

  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    const checkFavorite = async () => {
      if (!user?.user_id || !movie?.creations_id) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/check_favorite`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: user.user_id, creations_id: movie.creations_id }),
        });
        const data = await res.json();
        if (res.ok && data.isFavorite) {
          setIsFavorited(true);
        }
      } catch (err) {
        console.error("お気に入り確認エラー:", err);
      }
    };
    checkFavorite();
  }, [user?.user_id, movie?.creations_id]);

  const toggleFavorite = async () => {
    if (!user?.user_id || !movie?.title) {
      Alert.alert("エラー", "ユーザーIDまたは作品情報が不足しています");
      return;
    }

    try {
      const saveRes = await fetch(`${API_BASE_URL}/api/saveSpot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          title: movie.title,
          poster_path: movie.poster_path,
          release_date: movie.release_date,
        }),
      });

      const saveData = await saveRes.json();
      const creations_id = saveData.creations_id;

      if (!creations_id) {
        Alert.alert("エラー", "作品IDの取得に失敗しました");
        return;
      }

      const endpoint = isFavorited ? "/favorites/remove" : "/favorites";
      const method = "POST";

      const favRes = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          creations_id,
        }),
      });

      const favData = await favRes.json();
      if (favRes.ok) {
        setIsFavorited(!isFavorited);
        Alert.alert(
          !isFavorited ? "お気に入り追加" : "お気に入り解除",
          favData.message
        );
      } else {
        Alert.alert("エラー", favData?.error || "お気に入り処理に失敗しました");
      }
    } catch (err) {
      console.error("通信エラー:", err);
      Alert.alert("エラー", "通信エラーが発生しました");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.topBar}>
          <View style={styles.topBarContent}>
            <Text style={styles.topBarTitle}>ロケ地スポット情報</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text style={styles.sectionTitleMain}>タイトル</Text>
            <Text style={styles.sectionSubtitle}>詳細な説明</Text>
          </View>
          <View style={styles.article}>
            <View style={styles.imageContainer}>
              {movie?.poster_path ? (
                <Image
                  source={{ uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}` }}
                  style={styles.spotImagePlaceholder}
                />
              ) : (
                <View style={styles.spotImagePlaceholder} />
              )}
            </View>
            <View style={styles.articleContent}>
              <Text style={styles.articleTitle}>{movie?.title || "タイトル名未定"}</Text>
              <View style={styles.selectionBox} />
              <Text style={styles.articleSubtitle}>{movie?.overview || "説明がありません。"}</Text>
            </View>
          </View>
        </View>

        {specialSpots.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>🎬 聖地巡礼リスト</Text>
            <Text style={styles.sectionSubtitle}>AIが推定したロケ地候補</Text>
            {specialSpots.map((spot, index) => (
              <TouchableOpacity
                key={index}
                style={styles.spotCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate("RouteSuggestion", { spot })}
              >
                <View style={styles.imageContainer}>
                  {spot.image_url ? (
                    <Image source={{ uri: spot.image_url }} style={styles.spotImagePlaceholder} />
                  ) : (
                    <View style={styles.spotImagePlaceholder} />
                  )}
                </View>
                <View style={styles.articleContent}>
                  <Text style={styles.articleTitle}>{spot.title || `スポット${index + 1}`}</Text>
                  <Text style={styles.articleSubtitle}>{spot.scene || "シーン情報なし"}</Text>
                  <Text style={styles.articleSubtitle}>
                    {spot.place
                      ? `${spot.place.prefecture || "都道府県不明"} / ${spot.place.city || "市区町村不明"}`
                      : "場所情報なし"}
                  </Text>

                  <TouchableOpacity
                    style={styles.questButton}
                    onPress={() =>
                      navigation.navigate("SpotSelection", {
                        spot,
                        spot_id: spot.spot_id ?? spot_id, // ここで統一
                      })
                    }
                  >
                    <Text style={styles.questButtonText}>🎯 クエストへ</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {reviews.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>📝 口コミ一覧</Text>
            {reviews.map((review, idx) => (
              <View key={idx} style={styles.reviewItem}>
                <Text style={styles.reviewUser}>{review.username || "匿名ユーザー"}</Text>
                <Text style={styles.reviewScore}>⭐️ {review.score}</Text>
                <Text style={styles.reviewContent}>{review.content}</Text>
              </View>
            ))}
          </View>
        )}

        {spot_id && (
          <View style={{ padding: 16 }}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() =>
                navigation.navigate("ReviewPostScreen", {
                  spot_id,
                  spot_title: movie?.title,
                  quest_title: "",
                  movie,
                })
              }
            >
              <Text style={styles.primaryButtonText}>📝 レビューを書く</Text>
            </TouchableOpacity>
          </View>
        )}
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
              else if (tab.title === "設定") navigation.navigate("MypageScreen");
              else if (tab.title === "設定") navigation.navigate("Profile");
            }}
            style={styles.tab}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={styles.tabText}>{tab.title}</Text>
          </TouchableOpacity>
        ))}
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
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
  },
  scrollArea: {
    flex: 1,
  },
  topBar: {
    backgroundColor: "#f5f5f5",
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  topBarContent: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  section: {
    backgroundColor: "#fefefe",
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 12,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  sectionTitleMain: {
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  article: {
    flexDirection: "row",
    alignItems: "center",
  },
  imageContainer: {
    width: 100,
    height: 80,
    backgroundColor: "#ddd",
    borderRadius: 8,
    marginRight: 12,
  },
  spotCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    marginHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#eee",
  },
  spotImagePlaceholder: {
    flex: 1,
    backgroundColor: "#bbb",
    borderRadius: 8,
  },
  articleContent: {
    flex: 1,
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  selectionBox: {
    height: 20,
    backgroundColor: "#eee",
    borderRadius: 4,
    marginVertical: 4,
  },
  articleSubtitle: {
    fontSize: 12,
    color: "#444",
  },
  questButton: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#007aff",
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  questButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  reviewItem: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    borderColor: "#ddd",
    borderWidth: 1,
  },
  reviewUser: {
    fontSize: 14,
    fontWeight: "bold",
  },
  reviewScore: {
    fontSize: 14,
    color: "#ffa500",
  },
  reviewContent: {
    fontSize: 13,
    color: "#333",
    marginTop: 4,
  },
  bottomNav: {
    flexDirection: "row",
    borderTopColor: "#ddd",
    borderTopWidth: 1,
    backgroundColor: "#fff",
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
  },
  tabIcon: {
    fontSize: 20,
  },
  tabText: {
    fontSize: 12,
  },
  primaryButton: {
    backgroundColor: "#007aff",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

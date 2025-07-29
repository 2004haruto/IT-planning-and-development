import React, { useContext, useEffect, useState, useCallback } from "react";
import { useRoute, useFocusEffect } from "@react-navigation/native";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "@env";

export default function LocationSpotScreen({ navigation }) {
  const route = useRoute();
  const { user } = useContext(UserContext);
  const { movie, specialSpots = [] } = route.params || {};
  const [isFavorited, setIsFavorited] = useState(false);
  const [translatedDescription, setTranslatedDescription] = useState(null);
  const [message, setMessage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [creationsId, setCreationsId] = useState(null);


  const getTitle = (titleObj) => {
    if (typeof titleObj === "string") return titleObj;
    return titleObj?.romaji || titleObj?.english || titleObj?.native || "タイトル不明";
  };
  const title = getTitle(movie?.title);

  const checkFavorite = async (id) => {
    if (!user?.user_id || !id) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/check_favorite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, creations_id: id }),
      });
      const data = await res.json();
      setIsFavorited(res.ok && data.isFavorite);
    } catch (err) {
      console.error("お気に入り確認エラー:", err);
    }
  };

  useEffect(() => {
    const loadFromCache = async () => {
      if (!title) return;
      try {
        const cached = await AsyncStorage.getItem(`movie_${title}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.translatedDescription) setTranslatedDescription(parsed.translatedDescription);
          if (parsed.reviews) setReviews(parsed.reviews);
        }
      } catch (err) {
        console.error("キャッシュ読み込みエラー:", err);
      }
    };
    loadFromCache();
  }, [title]);

  useEffect(() => {
    const checkFavorite = async () => {
      if (!user?.user_id || !movie?.creations_id) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/saveSpot`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.user_id,
            title: {
              romaji: typeof movie.title === "object" ? movie.title.romaji : getTitle(movie.title),
              english: typeof movie.title === "object" ? movie.title.english : null,
              native: typeof movie.title === "object" ? movie.title.native : null,
            },
            poster_path: movie.poster_path || movie.coverImage?.large,
            release_date: movie.release_date,
          }),
        });

        const data = await res.json();
        if (res.ok && data.creations_id) {
          setCreationsId(data.creations_id);
          checkFavorite(data.creations_id);
        }
      } catch (err) {
        console.error("初期 creations_id 取得エラー:", err);
      }
    };

    if (user?.user_id && movie?.title) {
      fetchCreationsId();
    }
  }, [user?.user_id, movie?.title]);

  useEffect(() => {
    const raw = movie?.overview || movie?.description?.replace(/<[^>]+>/g, "");
    if (!raw || translatedDescription) return;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: raw }),
        });
        const data = await res.json();
        setTranslatedDescription(data.translated || "翻訳結果が見つかりませんでした。");
        await AsyncStorage.mergeItem(`movie_${title}`, JSON.stringify({ translatedDescription: data.translated }));
      } catch (err) {
        console.error("翻訳エラー:", err);
        setTranslatedDescription("翻訳に失敗しました。");
      }
    })();
  }, [movie]);

  useEffect(() => {
    if (route.params?.message) setMessage(route.params.message);
  }, [route.params]);

  useFocusEffect(
    useCallback(() => {
      const fetchReviews = async () => {
        if (!title) return;
        try {
          const res = await fetch(`${API_BASE_URL}/posts/by_title/${encodeURIComponent(title)}`);
          const data = await res.json();
          const valid = Array.isArray(data) ? data : [];
          setReviews(valid);
          await AsyncStorage.mergeItem(`movie_${title}`, JSON.stringify({ reviews: valid }));
          setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
          console.error("口コミ取得エラー:", err);
        }
      };
      fetchReviews();
    }, [movie])
  );

  const toggleFavorite = async () => {
    if (!user?.user_id || !creationsId) {
      Alert.alert("エラー", "ユーザーIDまたは作品情報が不足しています");
      return;
    }

    try {
      const endpoint = isFavorited ? "/favorites/remove" : "/favorites";
      const favRes = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id, creations_id: creationsId }),
      });

      const favData = await favRes.json();
      if (favRes.ok) {
        Alert.alert(isFavorited ? "お気に入り解除" : "お気に入り追加", favData.message);
        checkFavorite(creationsId);
      }
    } catch (err) {
      console.error("通信エラー:", err);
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

        {message && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.titleRow}>
            <Text style={styles.sectionTitleMain}>タイトル</Text>
            <TouchableOpacity onPress={toggleFavorite} style={styles.favoriteButton}>
              <Text style={styles.favoriteIcon}>{isFavorited ? "♥" : "♡"}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionSubtitle}>詳細な説明</Text>
          <View style={styles.article}>
            <View style={styles.imageContainer}>
              {movie?.poster_path || movie?.coverImage?.large ? (
                <Image
                  source={{
                    uri: movie?.poster_path
                      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                      : movie.coverImage.large,
                  }}
                  style={styles.spotImagePlaceholder}
                />
              ) : (
                <View style={styles.spotImagePlaceholder} />
              )}
            </View>
            <View style={styles.articleContent}>
              <Text style={styles.articleTitle}>{title}</Text>
              {/* ↓これを削除 */}
              {/* <View style={styles.selectionBox} /> */}
              <Text style={styles.articleSubtitle}>
                {translatedDescription || "説明文を翻訳中..."}
              </Text>
            </View>
          </View>
        </View>


        {reviews.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>📝 みんなの口コミ</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 8 }}
            >
              {reviews.map((r, i) => {
                const firstImage = r.images?.[0];
                const imageUrl = firstImage?.image_url
                  ? firstImage.image_url.startsWith("http")
                    ? firstImage.image_url
                    : `${API_BASE_URL}${firstImage.image_url}`
                  : null;

                return (
                  <View
                    key={i}
                    style={{
                      width: 260,
                      marginRight: 16,
                      padding: 12,
                      backgroundColor: '#fff',
                      borderRadius: 12,
                      shadowColor: '#000',
                      shadowOpacity: 0.1,
                      shadowOffset: { width: 0, height: 1 },
                      shadowRadius: 4,
                      elevation: 2,
                    }}
                  >
                    <Text style={styles.articleTitle}>⭐ {r.score}点</Text>
                    <Text style={styles.articleSubtitle}>{r.content}</Text>
                    {imageUrl && (
                      <Image
                        source={{ uri: imageUrl }}
                        style={{
                          width: '100%',
                          height: 140,
                          borderRadius: 8,
                          marginTop: 8,
                        }}
                        resizeMode="cover"
                      />
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {specialSpots.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>🎮 聖地巡礼リスト</Text>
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
                    onPress={() => {
                      if (!spot.location?.latitude || !spot.location?.longitude) {
                        Alert.alert("エラー", "このスポットには座標情報がありません。");
                        return;
                      }
                      navigation.navigate("SpotSelection", {
                        spot: {
                          ...spot,
                          latitude: spot.location.latitude,
                          longitude: spot.location.longitude,
                        },
                        title, // ← 渡す
                      });
                    }}
                  >
                    <Text style={styles.questButtonText}>🎯 クエストへ</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>🎮 聖地巡礼リスト</Text>
            <Text style={styles.sectionSubtitle}>AIによるロケ地提案は見つかりませんでした。</Text>
            <Text style={[styles.articleSubtitle, { marginTop: 8 }]}>聖地が存在しない可能性があります。</Text>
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
  messageBox: {
    backgroundColor: "#fff8e1",
    borderLeftWidth: 4,
    borderLeftColor: "#ffa000",
    padding: 12,
    margin: 12,
    borderRadius: 6,
  },
  messageText: {
    color: "#444000",
    fontSize: 12,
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
    color: "#ff3366",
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
});

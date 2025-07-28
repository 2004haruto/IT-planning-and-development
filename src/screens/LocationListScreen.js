import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Modal
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from "@env";
import { useNavigation, useRoute } from "@react-navigation/native";
import { UserContext } from "../context/UserContext";

export default function LocationListScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("tmdb");
  const [navigating, setNavigating] = useState(false); // ← 追加
  const navigation = useNavigation();
  const { user } = useContext(UserContext);
  const route = useRoute();

  useEffect(() => {
    if (route.params?.keyword) {
      setQuery(route.params.keyword);
      handleSearch(route.params.keyword);
    }
  }, [route.params]);

  const handleSearch = async (searchText = query) => {
    if (!searchText) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/movies/search?query=${encodeURIComponent(searchText)}&source=${source}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error("検索失敗:", err);
    }
    setLoading(false);
  };

  const resolveTitle = (titleObj) => {
    if (typeof titleObj === "string") return titleObj;
    return titleObj?.english || titleObj?.romaji || titleObj?.native || "タイトル不明";
  };

  const handleMoviePress = async (movie) => {
    setNavigating(true); // ローディング開始
    try {
      const title = resolveTitle(movie.title);
      const poster_path = movie.poster_path || movie.coverImage?.large || null;
      const release_date = movie.release_date || "アニメ（公開日不明）";

      // 映画情報キャッシュ保存
      await AsyncStorage.setItem("selected_movie", JSON.stringify({
        title,
        poster_path,
        release_date,
        raw: movie,
      }));

      // ① 映画情報保存（DB）
      await fetch(`${API_BASE_URL}/api/saveSpot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          title,
          poster_path,
          release_date,
        }),
      });

      // ② GPT API 呼び出しで聖地候補を取得
      const res = await fetch(`${API_BASE_URL}/spot_suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const spotData = await res.json();
      const specialSpots = Array.isArray(spotData.spots) ? spotData.spots : [];
      const message = spotData.message || ""; 

      // ③ SpotInformation 画面へ遷移
      navigation.navigate("SpotInformation", {
        movie,
        specialSpots,
        message,
        title,
      });
    } catch (error) {
      console.error("保存または取得失敗:", error);
    } finally {
      setNavigating(false); // ローディング終了
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* 🔽ぐるぐるローディング */}
      <Modal visible={navigating} transparent animationType="fade">
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={{ color: "#fff", marginTop: 12 }}>読み込み中...</Text>
        </View>
      </Modal>

      <View style={styles.topBar}>
        <View style={styles.topContent}>
          <Text style={styles.title}>映画 / アニメ検索</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.title2}>キーワード検索</Text>
        <View style={styles.textField}>
          <TextInput
            placeholder="映画やアニメのタイトルを入力"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch()}
            style={{ height: 40 }}
          />
        </View>
        <Text style={styles.info}>例: 君の名は</Text>

        <View style={{ flexDirection: "row", marginTop: 10 }}>
          <TouchableOpacity
            onPress={() => setSource("tmdb")}
            style={[styles.switchButton, source === "tmdb" && styles.selected]}
          >
            <Text>🎬 映画</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSource("anilist")}
            style={[styles.switchButton, source === "anilist" && styles.selected]}
          >
            <Text>📺 アニメ</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : (
          results.map((movie, idx) => {
            const title = resolveTitle(movie.title);
            const imageUri = movie.poster_path
              ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
              : movie.coverImage?.large;

            return (
              <TouchableOpacity key={idx} onPress={() => handleMoviePress(movie)}>
                <View style={styles.card}>
                  <View style={styles.imageContainer}>
                    {imageUri && (
                      <Image
                        source={{ uri: imageUri }}
                        style={{ width: "100%", height: 164 }}
                      />
                    )}
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>{title}</Text>
                    </View>
                  </View>
                  <View style={styles.textContent}>
                    <Text style={styles.subtitle}>
                      {movie.release_date || movie.startDate?.year || ""}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  topBar: {
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    backgroundColor: "#fff",
  },
  topContent: { flexDirection: "row", alignItems: "center", padding: 12 },
  title: { fontSize: 20, fontWeight: "500" },
  section: { padding: 12 },
  title2: { fontSize: 14, fontWeight: "500", marginBottom: 4 },
  textField: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
  },
  info: { fontSize: 12, color: "#888", marginTop: 4 },
  card: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 12,
  },
  imageContainer: {
    height: 164,
    backgroundColor: "#eee",
    justifyContent: "center",
  },
  tag: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#eee",
    padding: 4,
    borderTopLeftRadius: 6,
  },
  tagText: { fontSize: 12, fontWeight: "500" },
  textContent: { padding: 8 },
  subtitle: { fontSize: 16, fontWeight: "500" },
  switchButton: {
    flex: 1,
    alignItems: "center",
    padding: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginRight: 4,
    borderRadius: 6,
  },
  selected: {
    backgroundColor: "#d0f0ff",
  },
});
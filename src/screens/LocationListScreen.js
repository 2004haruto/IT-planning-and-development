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
} from "react-native";
import { API_BASE_URL } from "@env";
import { useNavigation, useRoute } from "@react-navigation/native";
import { UserContext } from "../context/UserContext";

export default function LocationListScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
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
      const res = await fetch(`${API_BASE_URL}/api/movies/search?query=${encodeURIComponent(searchText)}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error("検索失敗:", err);
    }
    setLoading(false);
  };

  const handleMoviePress = async (movie) => {
    try {
      // ① 映画情報保存して creations_id を取得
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
        console.warn("creations_id の取得に失敗しました");
        return;
      }

      // ② GPT API 呼び出しで聖地候補を取得
      const res = await fetch(`${API_BASE_URL}/special_spots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_interest: movie.title }),
      });
      const spotData = await res.json();
      const specialSpots = Array.isArray(spotData.spots) ? spotData.spots : [];

      // ③ creations_id を movie に追加して渡す
      navigation.navigate("SpotInformation", {
        movie: {
          ...movie,
          creations_id,
        },
        specialSpots,
      });
    } catch (error) {
      console.error("保存または取得失敗:", error);
    }
  };


  return (
    <ScrollView style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.topContent}>
          <Text style={styles.title}>映画検索</Text>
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
      </View>

      <View style={styles.section}>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : (
          results.map((movie, idx) => (
            <TouchableOpacity key={idx} onPress={() => handleMoviePress(movie)}>
              <View style={styles.card}>
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}` }}
                    style={{ width: "100%", height: 164 }}
                  />
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{movie.title}</Text>
                  </View>
                </View>
                <View style={styles.textContent}>
                  <Text style={styles.subtitle}>{movie.release_date}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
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
});
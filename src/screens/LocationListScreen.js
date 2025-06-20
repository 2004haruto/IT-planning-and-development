import React, { useState, useContext } from "react";
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, ActivityIndicator
} from "react-native";
import { API_BASE_URL } from "@env";
import { useNavigation } from "@react-navigation/native";
import { UserContext } from "../context/UserContext"; // ← 追加

export default function LocationListScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const { user } = useContext(UserContext); // ← ユーザーID取得

  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/movies/search?query=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error('検索失敗:', err);
    }
    setLoading(false);
  };

  const handleMoviePress = async (movie) => {
    try {
      await fetch(`${API_BASE_URL}/api/saveSpot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          title: movie.title,
          poster_path: movie.poster_path,
          release_date: movie.release_date,
        }),
      });
    } catch (error) {
      console.error("保存失敗:", error);
    }

    navigation.navigate('SpotInformation', { movie });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Image source={require("../assets/top0.png")} style={styles.topImage} />
        <View style={styles.topContent}>
          <Image source={require("../assets/top0.png")} style={styles.icon} />
          <Text style={styles.title}>ロケ地・聖地一覧</Text>
        </View>
      </View>

      {/* Keyword Input */}
      <View style={styles.section}>
        <Text style={styles.title2}>キーワード検索</Text>
        <View style={styles.textField}>
          <TextInput
            placeholder="映画やアニメのタイトルを入力"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            style={{ height: 40 }}
          />
        </View>
        <Text style={styles.info}>例: 君の名は</Text>
      </View>

      {/* Sort Options */}
      <View style={styles.section}>
        <Text style={styles.title2}>並び替え</Text>
        <View style={styles.row}>
          <View style={styles.chip}><Text style={styles.text2}>人気順</Text></View>
          <View style={styles.chip}><Text style={styles.text2}>エリア別</Text></View>
          <View style={styles.chip}><Text style={styles.text2}>新着順</Text></View>
        </View>
        <Text style={styles.info}>希望の順序でスポットを表示</Text>
      </View>

      {/* Area Filters */}
      <View style={styles.section}>
        <Text style={styles.title3}>エリアフィルター</Text>
        <View style={styles.row}>
          <View style={styles.areaChip}><Text>📍 東京</Text></View>
          <View style={styles.areaChip}><Text>🏞️ 京都</Text></View>
          <View style={styles.areaChip}><Text>🏖️ 沖縄</Text></View>
        </View>
      </View>

      {/* Movie Results */}
      <View style={styles.section}>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : (
          results.map((movie, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => handleMoviePress(movie)} // ← 修正ポイント
            >
              <View style={styles.card}>
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}` }}
                    style={{ width: "100%", height: 164 }}
                  />
                  <View style={styles.tag}><Text style={styles.tagText}>{movie.title}</Text></View>
                </View>
                <View style={styles.textContent}>
                  <Text style={styles.subtitle}>{movie.release_date}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Buttons */}
      <View style={styles.buttonSection}>
        <TouchableOpacity style={styles.secondaryButton}><Text style={styles.secondaryText}>地図で見る</Text></TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton}><Text style={styles.secondaryText}>公式サイト</Text></TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton}><Text style={styles.primaryText}>すべてのロケ地を表示</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff" },
  topBar: { shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, backgroundColor: "#fff" },
  topImage: { height: 24, width: "100%" },
  topContent: { flexDirection: "row", alignItems: "center", padding: 12 },
  icon: { width: 24, height: 24, marginRight: 8 },
  title: { fontSize: 20, fontWeight: "500" },
  section: { padding: 12 },
  title2: { fontSize: 14, fontWeight: "500", marginBottom: 4 },
  textField: { borderWidth: 1, borderColor: "#ccc", padding: 8, borderRadius: 6 },
  info: { fontSize: 12, color: "#888", marginTop: 4 },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { backgroundColor: "#eee", padding: 8, borderRadius: 6, marginRight: 8 },
  text2: { fontSize: 14 },
  title3: { fontSize: 18, fontWeight: "500", marginBottom: 8 },
  areaChip: { borderColor: "#ccc", borderWidth: 1, padding: 12, borderRadius: 6, marginRight: 8 },
  card: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, marginBottom: 12 },
  imageContainer: { height: 164, backgroundColor: "#eee", justifyContent: "center" },
  tag: { position: "absolute", top: 0, left: 0, backgroundColor: "#eee", padding: 4, borderTopLeftRadius: 6 },
  tagText: { fontSize: 12, fontWeight: "500" },
  textContent: { padding: 8 },
  subtitle: { fontSize: 16, fontWeight: "500" },
  buttonSection: { padding: 12 },
  secondaryButton: { borderColor: "#000", borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 8 },
  secondaryText: { fontSize: 16 },
  primaryButton: { backgroundColor: "#000", padding: 12, borderRadius: 8 },
  primaryText: { fontSize: 16, color: "#fff" },
});

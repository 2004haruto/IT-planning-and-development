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
  Modal,
  Alert,
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from "@env";
import { useNavigation, useRoute } from "@react-navigation/native";
import { UserContext } from "../context/UserContext";

export default function LocationListScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("tmdb"); // 'tmdb' | 'anilist' | 'community'
  const [navigating, setNavigating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // みんなの登録（作品）用フォーム
  const [newTitle, setNewTitle] = useState("");
  const [newPoster, setNewPoster] = useState("");
  const [newReleaseDate, setNewReleaseDate] = useState(""); // YYYY-MM-DD
  const [newDescription, setNewDescription] = useState("");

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
      if (source === "community") {
        // みんなの登録された作品を検索
        const res = await fetch(
          `${API_BASE_URL}/community/creations/search?query=${encodeURIComponent(searchText)}`
        );
        const data = await res.json();
        const shaped = (Array.isArray(data) ? data : []).map(r => ({
          _source: "community",
          community_creation_id: r.community_creation_id ?? r.creations_id ?? null,
          title: r.title,
          poster_path: r.poster_url || r.poster_path || null, // そのまま <Image uri> へ
          release_date: r.release_date || null,
          overview: r.description || null,
        }));
        setResults(shaped);
      } else {
        // 公式ソース（映画 / アニメ）
        const res = await fetch(
          `${API_BASE_URL}/api/movies/search?query=${encodeURIComponent(searchText)}&source=${source}`
        );
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("検索失敗:", err);
      Alert.alert("検索エラー", "検索に失敗しました。ネットワークやAPI設定を確認してください。");
    }
    setLoading(false);
  };

  const resolveTitle = (titleObj) => {
    if (typeof titleObj === "string") return titleObj;
    return titleObj?.english || titleObj?.romaji || titleObj?.native || "タイトル不明";
  };

  const handleMoviePress = async (movie) => {
    setNavigating(true);
    try {
      // みんなの登録 → そのまま詳細へ遷移
      if (movie._source === "community" || movie.community_creation_id) {
        const title = resolveTitle(movie.title);
        await AsyncStorage.setItem("selected_movie", JSON.stringify({
          title,
          poster_path: movie.poster_path || movie.poster_url || null,
          release_date: movie.release_date || null,
          raw: movie,
        }));
        navigation.navigate("SpotInformation", {
          movie,
          title,
          community_creation_id: movie.community_creation_id ?? movie.creations_id ?? null,
          specialSpots: [],
          message: "",
        });
        return;
      }

      // 公式（映画/TMDb or アニメ/AniList）のフロー（既存）
      const title = resolveTitle(movie.title);
      const poster_path = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : movie.coverImage?.large || null;
      const release_date = movie.release_date || movie.startDate?.year || null;

      await AsyncStorage.setItem("selected_movie", JSON.stringify({
        title,
        poster_path,
        release_date,
        raw: movie,
      }));

      // DB保存（既存API）
      await fetch(`${API_BASE_URL}/api/saveSpot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user?.user_id,
          title,
          poster_path,
          release_date,
        }),
      });

      // AI聖地候補（既存API）
      const res = await fetch(`${API_BASE_URL}/spot_suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const spotData = await res.json();
      const specialSpots = Array.isArray(spotData.spots) ? spotData.spots : [];
      const message = spotData.message || "";

      navigation.navigate("SpotInformation", {
        movie,
        specialSpots,
        message,
        title,
      });
    } catch (error) {
      console.error("保存または取得失敗:", error);
      Alert.alert("エラー", "遷移に必要な処理でエラーが発生しました。");
    } finally {
      setNavigating(false);
    }
  };

  const submitCommunityCreation = async () => {
    if (!newTitle.trim()) {
      Alert.alert("入力不足", "タイトルは必須です。");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/community/creations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user?.user_id || null,
          title: newTitle.trim(),
          poster_url: newPoster.trim() || null,
          release_date: newReleaseDate.trim() || null,
          description: newDescription.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "登録に失敗しました");

      setShowCreateModal(false);
      setNewTitle(""); setNewPoster(""); setNewReleaseDate(""); setNewDescription("");

      Alert.alert("登録完了", "作品を登録しました。「みんなの登録」で検索できます。");
      if (source === "community" && query) handleSearch();
    } catch (err) {
      console.error(err);
      Alert.alert("エラー", err.message || "登録に失敗しました。");
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* ぐるぐるローディング */}
      <Modal visible={navigating} transparent animationType="fade">
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={{ color: "#fff", marginTop: 12 }}>読み込み中...</Text>
        </View>
      </Modal>

      {/* 作品登録モーダル */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOuter}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>映画 / アニメを登録</Text>
            <View style={styles.textField}><TextInput placeholder="タイトル（必須）" value={newTitle} onChangeText={setNewTitle} /></View>
            <View style={styles.textField}><TextInput placeholder="ポスターURL（任意）" value={newPoster} onChangeText={setNewPoster} /></View>
            <View style={styles.textField}><TextInput placeholder="公開日（YYYY-MM-DD / 任意）" value={newReleaseDate} onChangeText={setNewReleaseDate} /></View>
            <View style={[styles.textField,{height:96}]}><TextInput placeholder="説明（任意）" value={newDescription} onChangeText={setNewDescription} multiline /></View>

            <View style={{ flexDirection:'row', marginTop:12 }}>
              <TouchableOpacity style={[styles.primaryBtn,{flex:1}]} onPress={submitCommunityCreation}>
                <Text style={styles.primaryBtnText}>登録する</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn,{flex:1, marginLeft:8}]} onPress={()=>setShowCreateModal(false)}>
                <Text style={styles.cancelBtnText}>閉じる</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 上部バー（右上に「＋登録」） */}
      <View style={styles.topBar}>
        <View style={[styles.topContent,{justifyContent:'space-between'}]}>
          <Text style={styles.title}>映画 / アニメ検索</Text>
          <TouchableOpacity onPress={()=>setShowCreateModal(true)} style={styles.addBtn}>
            <Text style={styles.addBtnText}>＋ 登録</Text>
          </TouchableOpacity>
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

        {/* ← ここに「みんなの登録」を追加 */}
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
          <TouchableOpacity
            onPress={() => setSource("community")}
            style={[styles.switchButton, source === "community" && styles.selected]}
          >
            <Text>👥 みんなの登録</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => handleSearch()} style={[styles.primaryBtn,{marginTop:10}]}>
          <Text style={styles.primaryBtnText}>検索する</Text>
        </TouchableOpacity>
      </View>

      <View className="results" style={styles.section}>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : (
          results.map((movie, idx) => {
            const title = resolveTitle(movie.title);
            const imageUri = movie._source === "community"
              ? (movie.poster_path || null)
              : (movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : movie.coverImage?.large);

            return (
              <TouchableOpacity key={idx} onPress={() => handleMoviePress(movie)}>
                <View style={styles.card}>
                  <View style={styles.imageContainer}>
                    {imageUri ? (
                      <Image source={{ uri: imageUri }} style={{ width: "100%", height: 164 }} />
                    ) : (
                      <View style={{ width:"100%", height:164, backgroundColor:"#ddd" }} />
                    )}
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>{title}</Text>
                    </View>
                  </View>
                  <View style={styles.textContent}>
                    <Text style={styles.subtitle}>
                      {movie.release_date || movie.startDate?.year || ""}
                    </Text>
                    {movie._source === "community" && (
                      <Text style={{ fontSize:12, color:"#666", marginTop:4 }}>（みんなの登録）</Text>
                    )}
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
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center'
  },
  topBar: { shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, backgroundColor: "#fff" },
  topContent: { flexDirection: "row", alignItems: "center", padding: 12 },
  title: { fontSize: 20, fontWeight: "500" },
  section: { padding: 12 },
  title2: { fontSize: 14, fontWeight: "500", marginBottom: 4 },
  textField: { borderWidth: 1, borderColor: "#ccc", padding: 8, borderRadius: 6 },
  info: { fontSize: 12, color: "#888", marginTop: 4 },
  card: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, marginBottom: 12 },
  imageContainer: { height: 164, backgroundColor: "#eee", justifyContent: "center" },
  tag: { position: "absolute", top: 0, left: 0, backgroundColor: "#eee", padding: 4, borderTopLeftRadius: 6 },
  tagText: { fontSize: 12, fontWeight: "500" },
  textContent: { padding: 8 },
  subtitle: { fontSize: 16, fontWeight: "500" },
  switchButton: { flex: 1, alignItems: "center", padding: 8, borderWidth: 1, borderColor: "#ccc", marginRight: 4, borderRadius: 6 },
  selected: { backgroundColor: "#d0f0ff" },
  addBtn: { paddingHorizontal:12, paddingVertical:6, borderRadius:8, backgroundColor:"#4caf50" },
  addBtnText: { color:"#fff", fontWeight:"600" },
  primaryBtn: { backgroundColor:"#007aff", paddingVertical:10, borderRadius:8, alignItems:'center' },
  primaryBtnText: { color:"#fff", fontWeight:"600" },
  cancelBtn: { backgroundColor:"#eee", paddingVertical:10, borderRadius:8, alignItems:'center' },
  cancelBtnText: { color:"#333", fontWeight:"600" },
  modalOuter: { flex:1, backgroundColor:'rgba(0,0,0,0.35)', justifyContent:'center', alignItems:'center', padding:16 },
  modalCard: { width:'100%', maxWidth:520, backgroundColor:'#fff', borderRadius:12, padding:16 },
  modalTitle: { fontSize:18, fontWeight:"bold", marginBottom:8 },
});

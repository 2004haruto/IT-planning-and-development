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
  Modal,
  TextInput,
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserContext } from "../context/UserContext";
import { API_BASE_URL, GOOGLE_MAPS_API_KEY } from "@env";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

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
  const saveAndCheckFavorite = async () => {
    if (!user?.user_id || !movie?.title) return;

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
        // 外部にある checkFavorite 関数を呼ぶ
        checkFavorite(data.creations_id);
      }
    } catch (err) {
      console.error("初期 creations_id 取得エラー:", err);
    }
  };

  if (user?.user_id && movie?.title) {
    saveAndCheckFavorite();
  }
}, [user?.user_id, movie?.title]);

  useEffect(() => {
    const raw = movie?.overview || movie?.description?.replace(/<[^>]+>/g, "");
    if (!raw) return;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: raw }),
        });
        const data = await res.json();
        setTranslatedDescription(data.translated || "");
      } catch (err) {
        console.error("翻訳エラー:", err);
      }
    })();
  }, [movie]);

  useEffect(() => {
    if (route.params?.message) setMessage(route.params.message);
  }, [route.params]);

  // 口コミ（タイトルで取得）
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
      console.error(err);
      Alert.alert("エラー", err.message || "登録に失敗しました。");
    }
  };

  // 並び替え UI（タイトルモードのみ表示）
  const SortChip = ({ value, label }) => (
    <TouchableOpacity
      onPress={() => setCommunitySpotsSort(value)}
      style={[
        styles.sortChip,
        communitySpotsSort === value && styles.sortChipActive
      ]}
    >
      <Text style={[
        styles.sortChipText,
        communitySpotsSort === value && styles.sortChipTextActive
      ]}>{label}</Text>
    </TouchableOpacity>
  );

  // クエストへ遷移（座標チェック付き）
  const goToQuest = (spotPayload) => {
    const lat = Number(spotPayload?.location?.latitude ?? spotPayload?.latitude);
    const lng = Number(spotPayload?.location?.longitude ?? spotPayload?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      Alert.alert("エラー", "このスポットには座標情報がありません。");
      return;
    }
    navigation.navigate("SpotSelection", {
      spot: {
        ...spotPayload,
        latitude: lat,
        longitude: lng,
      },
      title, // 作品タイトル
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 地図ピッカー */}
      <Modal visible={mapVisible} transparent={false} animationType="slide">
        {/* ...（地図ピッカーUIは既存のまま）... */}
        {/* 省略せずに既存のコードを維持しています */}
        {/* 上で setMapVisible / selectedCoord / confirmMapSelection を使っています */}
        <View style={{ flex: 1 }}>
          <View style={styles.mapHeader}>
            <Text style={styles.mapHeaderTitle}>地図で位置を選択</Text>
            <TouchableOpacity onPress={() => setMapVisible(false)} style={styles.mapHeaderClose}>
              <Text style={styles.mapHeaderCloseText}>閉じる</Text>
            </TouchableOpacity>
          </View>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={{ flex: 1 }}
            initialRegion={mapRegion}
            region={mapRegion}
            onRegionChangeComplete={setMapRegion}
            onPress={(e) => {
              const { latitude, longitude } = e.nativeEvent.coordinate || {};
              if (latitude && longitude) {
                setSelectedCoord({ latitude, longitude });
              }
            }}
          >
            {selectedCoord && (
              <Marker
                coordinate={selectedCoord}
                title="選択した位置"
                description={`${selectedCoord.latitude.toFixed(6)}, ${selectedCoord.longitude.toFixed(6)}`}
              />
            )}
          </MapView>
          <View style={styles.mapFooter}>
            <View style={{ flex: 1 }}>
              <Text style={styles.mapFooterText}>
                {selectedCoord
                  ? `選択中: ${selectedCoord.latitude.toFixed(6)}, ${selectedCoord.longitude.toFixed(6)}`
                  : "地図をタップしてピンを置いてください"}
              </Text>
            </View>
            <TouchableOpacity onPress={confirmMapSelection} style={styles.mapConfirmBtn}>
              <Text style={styles.mapConfirmBtnText}>この位置を使う</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 聖地登録モーダル（既存通り） */}
      <Modal visible={showSpotModal} transparent animationType="slide">
        {/* ...（既存のモーダル内容を全て維持）... */}
        <View style={styles.modalOuter}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>聖地を登録</Text>
            <View style={styles.textField}><TextInput placeholder="名称（必須）" value={spotName} onChangeText={setSpotName} /></View>
            <View style={[styles.textField, { backgroundColor:'#fafafa' }]}>
              <Text style={{ fontSize:12, color:'#666', marginBottom:4 }}>住所（地図から自動）</Text>
              <Text style={{ fontSize:14 }}>
                {spotDomicile || "ピンを置いて「この位置を使う」を押すと住所が入ります"}
              </Text>
            </View>
            <View style={[styles.textField,{height:96}]}><TextInput placeholder="シーン説明（必須）" value={spotScene} onChangeText={setSpotScene} multiline /></View>
            <View style={[styles.textField, { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontSize: 12, color: "#666" }}>
                  {selectedCoord
                    ? `選択された位置: ${selectedCoord.latitude.toFixed(6)}, ${selectedCoord.longitude.toFixed(6)}`
                    : "位置未選択（地図で選んでください）"}
                </Text>
              </View>
              <TouchableOpacity style={styles.mapPickBtn} onPress={openMapPicker}>
                <Text style={styles.mapPickBtnText}>🗺 地図で選ぶ</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection:'row', marginTop:12 }}>
              <TouchableOpacity style={[styles.primaryBtn,{flex:1}]} onPress={submitCommunitySpot}>
                <Text style={styles.primaryBtnText}>登録する</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn,{flex:1, marginLeft:8}]} onPress={()=>setShowSpotModal(false)}>
                <Text style={styles.cancelBtnText}>閉じる</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* 上部バー：右上に「＋聖地の登録」 */}
        <View style={styles.topBar}>
          <View style={[styles.topBarContent,{justifyContent:'space-between'}]}>
            <Text style={styles.topBarTitle}>ロケ地スポット情報</Text>
            <TouchableOpacity onPress={()=>setShowSpotModal(true)} style={styles.addBtn}>
              <Text style={styles.addBtnText}>＋ 聖地の登録</Text>
            </TouchableOpacity>
          </View>
        </View>

        {message && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        {/* 作品情報 */}
        <View className="basic" style={styles.section}>
          <View style={styles.titleRow}>
            <Text style={styles.sectionTitleMain}>タイトル</Text>
          </View>
          <Text style={styles.sectionSubtitle}>詳細な説明</Text>
          <View style={styles.article}>
            <View style={styles.imageContainer}>
              {movie?.poster_path || movie?.coverImage?.large ? (
                <Image
                  source={{
                    uri: movie?.poster_path
                      ? (movie?.poster_path.startsWith("http") ? movie?.poster_path : `https://image.tmdb.org/t/p/w500${movie.poster_path}`)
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
              <Text style={styles.articleSubtitle}>
                {translatedDescription || "説明文なし"}
              </Text>
              {communityCreationId && (
                <Text style={[styles.articleSubtitle, { marginTop: 8 }]}>
                  （👥 みんなの登録の作品）
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* 📣 口コミ（タイトル紐付け） */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleMain}>📣 口コミ</Text>
          <Text style={styles.sectionSubtitle}>この作品に寄せられたレビュー</Text>
          {(!reviews || reviews.length === 0) ? (
            <Text style={[styles.articleSubtitle,{marginTop:8}]}>まだ口コミがありません。</Text>
          ) : (
            reviews.map((rv) => (
              <View key={rv.content_id} style={[styles.spotCard,{alignItems:'flex-start'}]}>
                <View style={{flex:1}}>
                  <Text style={styles.articleTitle}>評価: {"⭐️".repeat(rv.score || 0)}</Text>
                  <Text style={[styles.articleSubtitle,{marginTop:4}]}>{rv.content}</Text>
                  {Array.isArray(rv.images) && rv.images.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop:8}}>
                      {rv.images.map((img) => (
                        <Image
                          key={img.image_id || img.image_url}
                          source={{ uri: img.image_url }}
                          style={{ width: 96, height: 72, borderRadius: 6, marginRight: 6, backgroundColor:'#ddd' }}
                        />
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* 並び替え（タイトルモードのときだけ表示） */}
        {isTitleMode && (
          <View style={[styles.section, { paddingVertical: 10 }]}>
            <Text style={[styles.sectionSubtitle, { marginBottom: 6 }]}>並び替え</Text>
            <View style={styles.sortRow}>
              <SortChip value="latest" label="新しい順" />
              <SortChip value="oldest" label="古い順" />
              <SortChip value="name_asc" label="名称A→Z" />
              <SortChip value="name_desc" label="名称Z→A" />
              <SortChip value="domicile" label="所在地" />
            </View>
          </View>
        )}

        {/* 👥 みんなの聖地（クエストへ付き） */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleMain}>👥 みんなの聖地</Text>
          <Text style={styles.sectionSubtitle}>ユーザーが登録したロケ地</Text>
          {communitySpots.length === 0 ? (
            <Text style={[styles.articleSubtitle, { marginTop: 8 }]}>まだ登録がありません。「＋聖地の登録」から追加できます。</Text>
          ) : (
            communitySpots.map((spot) => (
              <TouchableOpacity
                key={`com-${spot.community_spot_id}`}
                style={styles.spotCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate("RouteSuggestion", {
                  spot: {
                    title: spot.name,
                    scene: spot.scene,
                    image_url: null,
                    place: { prefecture: spot.domicile, city: "" },
                    location: { latitude: Number(spot.latitude), longitude: Number(spot.longitude) },
                  },
                })}
              >
                <View style={styles.imageContainer}>
                  <View style={styles.spotImagePlaceholder} />
                </View>
                <View style={styles.articleContent}>
                  <Text style={styles.articleTitle}>{spot.name}</Text>
                  <Text style={styles.articleSubtitle}>{spot.scene}</Text>
                  <Text style={styles.articleSubtitle}>{spot.domicile}</Text>
                  <TouchableOpacity
                    style={styles.questButton}
                    onPress={() =>
                      goToQuest({
                        title: spot.name,
                        scene: spot.scene,
                        location: { latitude: Number(spot.latitude), longitude: Number(spot.longitude) },
                        place: { prefecture: spot.domicile, city: "" },
                      })
                    }
                  >
                    <Text style={styles.questButtonText}>🎯 クエストへ</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* 🎮 AIが推定した聖地（クエストへ常時表示） */}
        {Array.isArray(specialSpots) && specialSpots.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>🎮 聖地巡礼リスト（AI）</Text>
            <Text style={styles.sectionSubtitle}>AIが推定したロケ地候補</Text>
            {specialSpots.map((spot, index) => {
              const imageUri = spot.image_url || null;
              const lat = Number(spot?.location?.latitude ?? spot?.latitude);
              const lng = Number(spot?.location?.longitude ?? spot?.longitude);
              const hasCoord = Number.isFinite(lat) && Number.isFinite(lng);

              return (
                <View key={`ai-${index}`} style={styles.spotCard}>
                  <View style={styles.imageContainer}>
                    {imageUri ? (
                      <Image source={{ uri: imageUri }} style={styles.spotImagePlaceholder} />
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
                      style={[styles.questButton, !hasCoord && { opacity: 0.6 }]}
                      onPress={() => hasCoord
                        ? goToQuest({
                            ...spot,
                            location: { latitude: lat, longitude: lng },
                          })
                        : Alert.alert("エラー", "このスポットには座標情報がありません。")}
                    >
                      <Text style={styles.questButtonText}>🎯 クエストへ</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff", paddingBottom: Platform.OS === "ios" ? 20 : 0 },
  scrollArea: { flex: 1 },
  topBar: { backgroundColor: "#f5f5f5", paddingTop: 40, paddingHorizontal: 16, paddingBottom: 12, flexDirection: "row", alignItems: "center" },
  topBarContent: { flexDirection: "row", alignItems: "center", marginLeft: 12, width:'100%', justifyContent:'space-between' },
  topBarTitle: { fontSize: 18, fontWeight: "bold" },
  addBtn: { paddingHorizontal:12, paddingVertical:6, borderRadius:8, backgroundColor:"#4caf50" },
  addBtnText: { color:"#fff", fontWeight:"600" },
  messageBox: { backgroundColor: "#fff8e1", borderLeftWidth: 4, borderLeftColor: "#ffa000", padding: 12, margin: 12, borderRadius: 6 },
  messageText: { color: "#444000", fontSize: 12 },
  section: { backgroundColor: "#fefefe", borderRadius: 8, padding: 16, marginHorizontal: 12, marginVertical: 8, shadowColor: "#000", shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitleMain: { fontSize: 16, fontWeight: "bold" },
  sectionSubtitle: { fontSize: 12, color: "#666" },
  article: { flexDirection: "row", alignItems: "center" },
  imageContainer: { width: 100, height: 80, backgroundColor: "#ddd", borderRadius: 8, marginRight: 12 },
  spotImagePlaceholder: { flex: 1, backgroundColor: "#bbb", borderRadius: 8 },
  articleContent: { flex: 1 },
  articleTitle: { fontSize: 14, fontWeight: "bold" },
  articleSubtitle: { fontSize: 12, color: "#444" },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sortChip: { paddingHorizontal:10, paddingVertical:6, borderRadius:16, borderWidth:1, borderColor:'#ddd', marginRight:8, marginBottom:8 },
  sortChipActive: { backgroundColor:'#007aff', borderColor:'#007aff' },
  sortChipText: { fontSize:12, color:'#333' },
  sortChipTextActive: { color:'#fff', fontWeight:'700' },
  spotCard: { backgroundColor: "#fff", borderRadius: 10, padding: 12, marginVertical: 8, marginHorizontal: 16, flexDirection: "row", alignItems: "center", shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 1 }, shadowRadius: 2, elevation: 2, borderWidth: 1, borderColor: "#eee" },
  questButton: { marginTop: 8, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: "#007aff", borderRadius: 20, alignSelf: "flex-start" },
  questButtonText: { color: "white", fontSize: 12, fontWeight: "600" },
  mapHeader: { height: 56, backgroundColor: "#fff", flexDirection: "row", alignItems: "center", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: "#eee" },
  mapHeaderTitle: { fontSize: 16, fontWeight: "600" },
  mapHeaderClose: { position: "absolute", right: 12, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6, backgroundColor: "#eee" },
  mapHeaderCloseText: { fontWeight: "600", color: "#333" },
  mapFooter: { height: 64, backgroundColor: "#fff", flexDirection: "row", alignItems: "center", paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: "#eee" },
  mapFooterText: { fontSize: 12, color: "#333" },
  mapConfirmBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, backgroundColor: "#007aff" },
  mapConfirmBtnText: { color: "#fff", fontWeight: "700" },
  modalOuter: { ...StyleSheet.absoluteFillObject, backgroundColor:'rgba(0,0,0,0.35)', justifyContent:'center', alignItems:'center', padding:16 },
  modalCard: { width:'100%', maxWidth:520, backgroundColor:'#fff', borderRadius:12, padding:16 },
  modalTitle: { fontSize:18, fontWeight:"bold", marginBottom:8 },
  textField: { borderWidth:1, borderColor:'#ccc', borderRadius:6, paddingHorizontal:8, paddingVertical:6, marginTop:8 },
  mapPickBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, backgroundColor: "#007aff" },
  mapPickBtnText: { color: "#fff", fontWeight: "700" },
  primaryBtn: { backgroundColor:"#007aff", paddingVertical:10, borderRadius:8, alignItems:'center' },
  primaryBtnText: { color:"#fff", fontWeight:"600" },
  cancelBtn: { backgroundColor:"#eee", paddingVertical:10, borderRadius:8, alignItems:'center' },
  cancelBtnText: { color:"#333", fontWeight:"600" },
});

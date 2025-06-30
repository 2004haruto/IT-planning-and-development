import React from "react";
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

export default function LocationSpotScreen({ navigation }) {
  const route = useRoute();
  const { movie, specialSpots = [] } = route.params || {};

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={{ paddingBottom: 30 }} // ボトム余白追加
      >
        {/* トップバー */}
        <View style={styles.topBar}>
          <View style={styles.topBarContent}>
            <Text style={styles.topBarTitle}>ロケ地スポット情報</Text>
          </View>
        </View>

        {/* スポット情報 */}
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

        {/* 聖地スポット */}
        {specialSpots.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitleMain}>🎬 聖地巡礼リスト</Text>
            <Text style={styles.sectionSubtitle}>AIが推定したロケ地候補</Text>

            {specialSpots.map((spot, index) => (
              <View key={index} style={styles.spotCard}>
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
                </View>
              </View>
            ))}
          </View>
        )}

        {/* みんなの投稿 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionTitle}>
              <Text style={styles.sectionTitleMain}>みんなの投稿</Text>
            </View>
            <View style={styles.post}>
              <View style={styles.postUser}>
                <View style={styles.postAvatarContainer}>
                  <View style={styles.postAvatar} />
                  <View style={styles.postUserText}>
                    <Text style={styles.postUserName}>ユーザーC</Text>
                    <Text style={styles.postUserSub}>5分前, アニメ聖地1</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.iconButton}>
                  <Text style={styles.iconButtonText}>•••</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.postImageContainer}>
                <View style={styles.postImage}>
                  <Text style={styles.postImageTitle}>楽しい体験</Text>
                  <View style={styles.pagination}>
                    <View style={styles.pageDot} />
                    <View style={styles.pageDot} />
                    <View style={styles.pageDot} />
                    <View style={styles.pageDot} />
                  </View>
                </View>
              </View>
              <View style={styles.postTextContent}>
                <Text style={styles.postTitle}>最高でした！</Text>
                <View style={styles.labelGroup}>
                  <View style={styles.label}>
                    <Text style={styles.labelText}>アニメ</Text>
                  </View>
                  <View style={[styles.label, styles.labelSecondary]}>
                    <Text style={styles.labelText}>体験</Text>
                  </View>
                </View>
              </View>
            </View>
            <View style={styles.sectionTitleRow}>
              <TouchableOpacity
                style={styles.reviewButton}
                onPress={() => navigation.navigate("ReviewPostScreen")}
              >
                <Text style={styles.reviewButtonText}>レビューを書く</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

      </ScrollView>

      {/* ボタン群 */}
      <View style={styles.buttonBar}>
        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>ルート案内</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate("SpotSelection")}>
          <Text style={styles.secondaryButtonText}>クエスト</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>地図を共有する</Text>
        </TouchableOpacity>
      </View>

      {/* ボトムナビ */}
      <View style={styles.bottomNav}>
        {navTabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              if (tab.title === "ホーム") navigation.navigate("Home");
              else if (tab.title === "マップ") navigation.navigate("SpotMapScreen");
              else if (tab.title === "クエスト") navigation.navigate("QuestScreen");
              else if (tab.title === "お気に入り") navigation.navigate("FavoriteSpotScreen");
              else if (tab.title === "設定") navigation.navigate("SettingScreen");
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
  vectorIcon: {
    width: 20,
    height: 20,
    marginLeft: 8,
    resizeMode: "contain",
  },
  post: {
    backgroundColor: "#fafafa",
    padding: 12,
    borderRadius: 8,
  },
  postUser: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  postAvatarContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ccc",
    marginRight: 8,
  },
  postUserText: {
    justifyContent: "center",
  },
  postUserName: {
    fontWeight: "bold",
  },
  postUserSub: {
    fontSize: 10,
    color: "#666",
  },
  iconButton: {
    padding: 6,
  },
  iconButtonText: {
    fontSize: 24,
    fontWeight: "bold",
  },
  postImageContainer: {
    marginTop: 8,
    height: 150,
    backgroundColor: "#ddd",
    borderRadius: 8,
  },
  postImage: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 8,
    backgroundColor: "#bbb",
    borderRadius: 8,
  },
  postImageTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginTop: 4,
  },
  pageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#999",
    marginRight: 6,
  },
  postTextContent: {
    marginTop: 8,
  },
  postTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  labelGroup: {
    flexDirection: "row",
    marginTop: 4,
  },
  label: {
    backgroundColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 8,
  },
  labelSecondary: {
    backgroundColor: "#bbb",
  },
  labelText: {
    fontSize: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  reviewButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0a84ff",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  reviewButtonText: {
    color: "white",
    marginRight: 6,
  },
  buttonBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderTopColor: "#ddd",
    borderTopWidth: 1,
    backgroundColor: "#fff",
  },
  secondaryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#eee",
  },
  secondaryButtonText: {
    color: "#333",
    fontWeight: "bold",
  },
  primaryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: "#007aff",
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "bold",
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

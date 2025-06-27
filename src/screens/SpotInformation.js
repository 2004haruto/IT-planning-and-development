import React from "react";
import { useRoute } from "@react-navigation/native";
import { ScrollView, View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";

export default function LocationSpotScreen() {
  const route = useRoute();
  const { movie, specialSpots } = route.params || {};

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollArea}>
        {/* トップバー */}
        <View style={styles.topBar}>
          <View style={styles.topBarContent}>
            <Text style={styles.topBarTitle}>ロケ地スポット情報</Text>
          </View>
        </View>

        {/* スポット情報（映画タイトルと画像） */}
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



        {/* GPS連携 */}
        <View style={styles.mapContainer}>
          <View style={styles.mapInner}>
            <Image source={require("../assets/top0.png")} style={styles.mapImage} />
            <Text style={styles.mapTitle}>GPS連携でスポットの位置を表示</Text>
            <Image source={require("../assets/top0.png")} style={styles.icLocation} />
          </View>
        </View>

        {/* スポット画像ギャラリー */}
        <View style={styles.galleryContainer}>
          <Text style={styles.galleryTitle}>スポットの画像ギャラリー</Text>
          <View style={styles.pagination}>
            <View style={styles.pageDot} />
            <View style={styles.pageDot} />
            <View style={styles.pageDot} />
            <View style={styles.pageDot} />
          </View>
        </View>


       {specialSpots.map((spot, index) => (
  <View key={index} style={styles.article}>
    <View style={styles.imageContainer}>
      {spot.image_url ? (
        <Image
          source={{ uri: spot.image_url }}
          style={styles.spotImagePlaceholder}
        />
      ) : (
        <View style={styles.spotImagePlaceholder} />
      )}
    </View>
    <View style={styles.articleContent}>
      <Text style={styles.articleTitle}>{spot.title || `スポット${index + 1}`}</Text>
      <Text style={styles.articleSubtitle}>{spot.scene || 'シーン情報なし'}</Text>
      <Text style={styles.articleSubtitle}>
        {spot.place
          ? `${spot.place.prefecture || '都道府県不明'} / ${spot.place.city || '市区町村不明'}`
          : '場所情報なし'}
      </Text>
    </View>
  </View>
))}




        {/* みんなの投稿 */}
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
        </View>

        {/* 年代で絞り込み & ユーザーレビュー */}
        <View style={styles.section}>
          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>年代で絞り込み</Text>
            <View style={styles.chipGroup}>
              <View style={styles.chip}><Text style={styles.chipText}>2020年代</Text></View>
              <View style={styles.chip}><Text style={styles.chipText}>2010年代</Text></View>
              <View style={styles.chip}><Text style={styles.chipText}>2000年代</Text></View>
            </View>
          </View>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitleMain}>ユーザーレビュー</Text>
            <TouchableOpacity style={styles.reviewButton}>
              <Text style={styles.reviewButtonText}>レビューを書く</Text>
              <Image source={require("../assets/top0.png")} style={styles.reviewIcon} />
            </TouchableOpacity>
          </View>
          <View style={styles.reviewRow}>
            <View style={styles.reviewCard}>
              <View style={styles.reviewUser}>
                <View style={styles.postAvatar} />
                <Text style={styles.reviewUserName}>ユーザー1</Text>
                <Image source={require("../assets/top0.png")} style={styles.reviewFrame} />
              </View>
              <Text style={styles.reviewText}>素晴らしい体験でした！</Text>
            </View>
            <View style={styles.reviewCard}>
              <View style={styles.reviewUser}>
                <View style={styles.postAvatar} />
                <Text style={styles.reviewUserName}>ユーザー2</Text>
                <Image source={require("../assets/top0.png")} style={styles.reviewFrame} />
              </View>
              <Text style={styles.reviewText}>景色が最高です！</Text>
            </View>
          </View>
        </View>

        {/* 周辺のおすすめスポット */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text style={styles.sectionTitleMain}>周辺のおすすめスポット</Text>
            <Text style={styles.sectionSubtitle}>AIによる推薦</Text>
          </View>
          <View style={styles.recommendItem}>
            <View style={styles.recommendIconBox}>
              <Text style={styles.recommendIcon}>🏞️</Text>
            </View>
            <View style={styles.recommendTextBox}>
              <Text style={styles.recommendTitle}>公園</Text>
              <Text style={styles.recommendSubtitle}>リラックスできる場所</Text>
            </View>
            <Text style={styles.recommendDistance}>徒歩5分</Text>
            <Image source={require("../assets/top0.png")} style={styles.vectorSmall} />
          </View>
          <View style={styles.recommendItem}>
            <View style={styles.recommendIconBox}>
              <Text style={styles.recommendIcon}>🍽️</Text>
            </View>
            <View style={styles.recommendTextBox}>
              <Text style={styles.recommendTitle}>レストラン</Text>
              <Text style={styles.recommendSubtitle}>地元料理が楽しめる</Text>
            </View>
            <Text style={styles.recommendDistance}>徒歩10分</Text>
            <Image source={require("../assets/top0.png")} style={styles.vectorSmall} />
          </View>
        </View>

        {/* 関連するクエスト情報 */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text style={styles.sectionTitleMain}>関連するクエスト情報</Text>
          </View>
          <View style={styles.article}>
            <View style={styles.imageContainer}>
              <View style={styles.spotImagePlaceholder} />
            </View>
            <View style={styles.articleContent}>
              <Text style={styles.articleTitle}>クエスト名</Text>
              <Text style={styles.articleSubtitle}>スタンプを集めよう</Text>
              <View style={styles.selectionBox} />
              <Text style={styles.articleSubtitle}>訪れるとスタンプがもらえます！</Text>
            </View>
            <Image source={require("../assets/top0.png")} style={styles.vectorIcon} />
          </View>
        </View>

      </ScrollView>

      {/* ボタン群 */}
      <View style={styles.buttonBar}>
        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>ルート案内</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>スポットを保存</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>地図を共有する</Text>
        </TouchableOpacity>
      </View>

      {/* ボトムナビ */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabIcon}>🏠</Text>
          <Text style={styles.tabText}>ホーム</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabIcon}>🎬</Text>
          <Text style={styles.tabText}>映画</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabIcon}>🔥</Text>
          <Text style={styles.tabText}>人気</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabIcon}>👤</Text>
          <Text style={styles.tabText}>マイページ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // トップバー
  topBar: {
    backgroundColor: "#f5f5f5",
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  topImage: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  topBarContent: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  icLeft: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    marginRight: 8,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  // セクションタイトル
  section: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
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

  // article（スポット情報など）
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

  // GPS連携
  mapContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  mapInner: {
    backgroundColor: "#e0f7fa",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  mapImage: {
    width: "100%",
    height: 150,
    resizeMode: "contain",
  },
  mapTitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "bold",
  },
  icLocation: {
    width: 24,
    height: 24,
    marginTop: 4,
    resizeMode: "contain",
  },

  // アバターセクション
  avatarSection: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#bbb",
    marginRight: 12,
  },
  avatarTextFrame: {
    flex: 1,
  },
  avatarTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  avatarSubtitle: {
    fontSize: 12,
    color: "#666",
  },

  // ギャラリー
  galleryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  galleryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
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

  // 投稿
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

  // 絞り込み＆レビュー
  filterSection: {
    marginBottom: 8,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  chipGroup: {
    flexDirection: "row",
    marginTop: 4,
  },
  chip: {
    backgroundColor: "#eee",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: {
    fontSize: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  reviewIcon: {
    width: 16,
    height: 16,
    resizeMode: "contain",
  },
  reviewRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  reviewCard: {
    backgroundColor: "#fafafa",
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
  },
  reviewUser: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  reviewUserName: {
    marginLeft: 8,
    fontWeight: "bold",
  },
  reviewFrame: {
    width: 24,
    height: 24,
    marginLeft: 8,
    resizeMode: "contain",
  },
  reviewText: {
    fontSize: 12,
    color: "#444",
  },

  // 周辺おすすめスポット
  recommendItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  recommendIconBox: {
    width: 36,
    height: 36,
    backgroundColor: "#eee",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  recommendIcon: {
    fontSize: 20,
  },
  recommendTextBox: {
    flex: 1,
  },
  recommendTitle: {
    fontWeight: "bold",
  },
  recommendSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  recommendDistance: {
    fontSize: 12,
    color: "#666",
    marginRight: 8,
  },
  vectorSmall: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },

  // ボタン群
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

  // ボトムナビ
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









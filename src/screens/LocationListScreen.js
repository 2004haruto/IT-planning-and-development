import React from "react";
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from "react-native";

const locations = [
  {
    image: "映画の撮影地画像 1",
    tag: "ジブリ系",
    title: "スタジオジブリ美術館",
    subtitle: "東京",
  },
  {
    image: "映画の撮影地画像 2",
    tag: "君の名は",
    title: "伏見稲荷大社",
    subtitle: "京都",
  },
  {
    image: "映画の撮影地画像 3",
    tag: "あの花",
    title: "ハワイアン・ビーチ",
    subtitle: "沖縄",
  },
  {
    image: "映画の撮影地画像 4",
    tag: "進撃の巨人",
    title: "新宿御苑",
    subtitle: "東京",
  },
];

export default function LocationListScreen( { navigation } ) {
  return (
    <ScrollView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topContent}>
          <Image source={require("../assets/top0.png")} style={styles.icon} />
          <Text style={styles.title}>ロケ地・聖地一覧</Text>
        </View>
      </View>

      {/* Keyword Input */}
      <View style={styles.section}>
        <Text style={styles.title2}>キーワード検索</Text>
        <View style={styles.textField}>
          <Text style={styles.textGray}>映画やアニメのタイトルを入力</Text>
        </View>
        <Text style={styles.info}>例: スタジオジブリ</Text>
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

      {/* Spot Cards */}
      <View style={styles.section}>
        <TouchableOpacity onPress={() => navigation.navigate('SpotInformation')}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {locations.map((loc, idx) => (
            <View key={idx} style={[styles.card, { marginRight: 12, width: 200 }]}>
              <View style={styles.imageContainer}>
                <View style={styles.image}><Text style={styles.imageText}>{loc.image}</Text></View>
                <View style={styles.tag}><Text style={styles.tagText}>{loc.tag}</Text></View>
              </View>
              <View style={styles.textContent}>
                <Text style={styles.title6}>{loc.title}</Text>
                <Text style={styles.subtitle}>{loc.subtitle}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        </TouchableOpacity>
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
  textGray: { color: "#888" },
  info: { fontSize: 12, color: "#888", marginTop: 4 },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { backgroundColor: "#eee", padding: 8, borderRadius: 6, marginRight: 8 },
  text2: { fontSize: 14 },
  title3: { fontSize: 18, fontWeight: "500", marginBottom: 8 },
  areaChip: { borderColor: "#ccc", borderWidth: 1, padding: 12, borderRadius: 6, marginRight: 8 },
  card: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, marginBottom: 12 },
  imageContainer: { height: 164, backgroundColor: "#eee", justifyContent: "center" },
  image: { flex: 1, justifyContent: "center", alignItems: "center" },
  imageText: { textAlign: "center", fontSize: 12 },
  tag: { position: "absolute", top: 0, left: 0, backgroundColor: "#eee", padding: 4, borderTopLeftRadius: 6 },
  tagText: { fontSize: 12, fontWeight: "500" },
  textContent: { padding: 8 },
  title6: { fontSize: 12 },
  subtitle: { fontSize: 16, fontWeight: "500" },
  buttonSection: { padding: 12 },
  secondaryButton: { borderColor: "#000", borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 8 },
  secondaryText: { fontSize: 16 },
  primaryButton: { backgroundColor: "#000", padding: 12, borderRadius: 8 },
  primaryText: { fontSize: 16, color: "#fff" },
});

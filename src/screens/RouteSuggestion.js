import React from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";

export default function RouteSuggestion( { navigation } ) {
  const plans = [
    { id: 1, title: "詳細を見る", subtitle: "新宿・池袋1日巡礼コース" },
    { id: 2, title: "このプランで巡る", subtitle: "秋葉原・上野1日巡礼コース" },
    { id: 3, title: "このプランで巡る", subtitle: "渋谷・原宿1日巡礼コース" },
  ];

  return (
    <View style={styles.page}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.content}>
          <Text style={styles.title}>AIによるルート提案</Text>
          <View style={styles.iconButtons}>
            <Text style={styles.icon}>🔍</Text>
            <Text style={styles.icon}>♡</Text>
          </View>
        </View>
      </View>

      {/* 出発地選択 */}
      <View style={styles.input}>
        <Text style={styles.title2}>出発地 / エリアを選択</Text>
        <View style={styles.textfield}>
          <TextInput
            placeholder="出発地を入力..."
            placeholderTextColor="#999"
            style={styles.text}
          />
        </View>
      </View>

      {/* 検索ボタン */}
      <View style={styles.button}>
        <TouchableOpacity onPress={() => navigation.navigate('RouteGuideScreen')} style={styles.primary}>
          <Text style={styles.title3}>検索</Text>
        </TouchableOpacity>
      </View>

      {/* プラン一覧 */}
      <ScrollView horizontal style={styles.row} showsHorizontalScrollIndicator={false}>
        {plans.map((plan) => (
          <View key={plan.id} style={styles.card}>
            <View style={styles.imageContainer}>
              <View style={styles.image}>
                <Text style={styles.title4}>地図のサムネイル</Text>
              </View>
            </View>
            <View style={styles.textContent}>
              <Text style={styles.title5}>{plan.title}</Text>
              <Text style={styles.subtitle}>{plan.subtitle}</Text>
              <View style={styles.iconButtons2}>
                <Text style={styles.icon}>🔘</Text>
                <Text style={styles.icon}>🔘</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 40,
  },
  topBar: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 6,
    elevation: 4,
  },
  content: {
    padding: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "500",
    color: "#000",
  },
  iconButtons: {
    flexDirection: "row",
    gap: 8,
  },
  icon: {
    width: 24,
    height: 24,
    fontSize: 16,
    textAlign: "center",
  },
  input: {
    padding: 12,
  },
  title2: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
    marginBottom: 4,
  },
  textfield: {
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: {
    fontSize: 14,
    color: "#000",
  },
  button: {
    paddingHorizontal: 12,
    marginTop: 8,
  },
  primary: {
    backgroundColor: "#000",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  title3: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  row: {
    paddingHorizontal: 12,
    marginTop: 12,
  },
  card: {
    width: 150,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderRadius: 6,
    overflow: "hidden",
    marginRight: 8,
  },
  imageContainer: {
    height: 150,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title4: {
    fontSize: 12,
    color: "#000",
  },
  textContent: {
    padding: 8,
  },
  title5: {
    fontSize: 12,
    color: "#000",
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
    marginVertical: 4,
  },
  iconButtons2: {
    flexDirection: "row",
    gap: 8,
  },
});

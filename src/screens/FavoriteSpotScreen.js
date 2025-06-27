import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

export default function FavoriteSpotsScreen({ navigation }) {
  const spots = [
    {
      title: "海の美しい景色",
      place: "ビーチ",
      subtitle: "映画『海の幸』のロケ地",
    },
    {
      title: "静かな山の景色",
      place: "山の聖地",
      subtitle: "アニメ『天空の冒険』のロケ地",
    },
    {
      title: "歴史的な街並み",
      place: "古城",
      subtitle: "映画『城の物語』のロケ地",
    },
  ];

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.title}>お気に入りスポット</Text>
      </View>

      {/* Section Title */}
      <Text style={styles.sectionTitle}>登録したお気に入りスポット</Text>

      {/* Cards */}
      <ScrollView horizontal style={styles.cardRow} showsHorizontalScrollIndicator={false}>
        {spots.map((spot, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.imageContainer}>
              <Text style={styles.cardTitle}>{spot.title}</Text>
              <View style={styles.tag}>
                <Text style={styles.tagText}>お気に入り</Text>
              </View>
            </View>
            <View style={styles.textContent}>
              <Text style={styles.place}>{spot.place}</Text>
              <Text style={styles.subtitle}>{spot.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Back Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>戻る</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingBottom: 12,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#fff",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  leftIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
  },
  iconButtons: {
    flexDirection: "row",
    gap: 8,
  },
  icon: {
    fontSize: 20,
    marginHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    paddingHorizontal: 16,
    marginTop: 16,
  },
  cardRow: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  card: {
    width: 150,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
    marginRight: 12,
    backgroundColor: "#fff",
  },
  imageContainer: {
    height: 100,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  cardTitle: {
    fontSize: 12,
    color: "#000",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  tag: {
    position: "absolute",
    top: 4,
    left: 4,
    backgroundColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  textContent: {
    padding: 8,
  },
  place: {
    fontSize: 12,
    color: "#000",
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginTop: 2,
  },
  buttonContainer: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  backButton: {
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});

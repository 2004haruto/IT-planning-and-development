import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import * as Location from "expo-location";
import { GOOGLE_PLACES_API_KEY } from "@env";

export default function RouteSuggestionScreen({ navigation }) {
  const route = useRoute();
  const { spot } = route.params || {};
  const [departure, setDeparture] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedCoords, setSelectedCoords] = useState(null);

  // 入力で予測変換候補を取得
  useEffect(() => {
    if (!departure || departure === "現在地") {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
            departure
          )}&key=${GOOGLE_PLACES_API_KEY}&language=ja&components=country:jp`
        );
        const data = await res.json();
        setSuggestions(data.predictions || []);
      } catch (err) {
        console.error("Place fetch error:", err);
      }
    };

    const delayDebounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(delayDebounce);
  }, [departure]);

  // プレイスID → 座標取得
  const fetchCoordsFromPlaceId = async (placeId) => {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=geometry&key=${GOOGLE_PLACES_API_KEY}`
    );
    const data = await res.json();
    const loc = data.result.geometry.location;
    return { latitude: loc.lat, longitude: loc.lng };
  };

  // 現在地取得
  const useCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("現在地の利用が許可されていません。");
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      console.log("📍 現在地:", coords);
      setDeparture("現在地");
      setSelectedCoords(coords);
    } catch (error) {
      console.error("現在地取得エラー:", error);
      alert("現在地の取得に失敗しました。");
    }
  };

  // 検索実行
  const handleSearch = () => {
    if (!spot) return;

    if (departure === "現在地") {
      if (!selectedCoords) {
        alert("現在地の取得が完了していません。もう一度お試しください。");
        return;
      }
      navigation.navigate("RouteGuideScreen", { spot, departure: selectedCoords });
    } else {
      navigation.navigate("RouteGuideScreen", { spot, departure });
    }
  };

  return (
    <View style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.title}>AIによるルート提案</Text>
        <TouchableOpacity onPress={useCurrentLocation}>
          <Text style={styles.icon}>📍現在地を使用</Text>
        </TouchableOpacity>
      </View>

      {/* 出発地入力 */}
      <Text style={styles.label}>出発地 / エリアを選択</Text>
      <TextInput
        style={styles.input}
        placeholder="出発地を入力..."
        placeholderTextColor="#888"
        value={departure}
        onChangeText={(text) => {
          setDeparture(text);
          setSelectedCoords(null);
        }}
      />

      {/* 候補表示 */}
      {suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(item) => item.place_id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.suggestionItem}
              onPress={async () => {
                setDeparture(item.description);
                const coords = await fetchCoordsFromPlaceId(item.place_id);
                setSelectedCoords(coords);
                setSuggestions([]);
              }}
            >
              <Text>{item.description}</Text>
            </TouchableOpacity>
          )}
          style={styles.suggestionList}
        />
      )}

      {/* 検索ボタン */}
      <TouchableOpacity
        style={[
          styles.searchButton,
          (!departure || !spot) && { backgroundColor: "#ccc" },
        ]}
        onPress={handleSearch}
        disabled={!departure || !spot}
      >
        <Text style={styles.searchButtonText}>検索</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 48, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 20, fontWeight: "bold" },
  icon: { fontSize: 16, color: "#007aff" },
  label: { fontSize: 14, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  suggestionList: {
    maxHeight: 160,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 8,
  },
  suggestionItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  searchButton: {
    backgroundColor: "black",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  searchButtonText: { color: "#fff", fontWeight: "bold" },
});

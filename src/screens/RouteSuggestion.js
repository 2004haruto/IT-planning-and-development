import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from "react-native";
import { useRoute } from "@react-navigation/native";

export default function RouteSuggestionScreen({ navigation }) {
    const route = useRoute();
    const { spot } = route.params || {};
    const [departure, setDeparture] = useState("");

    const handleSearch = () => {
        if (!departure || !spot) return;
        navigation.navigate("RouteGuideScreen", { spot, departure });
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>AIによるルート提案</Text>
                <View style={styles.icons}>
                    <Text style={styles.icon}>🔍</Text>
                    <Text style={styles.icon}>🤍</Text>
                </View>
            </View>

            {/* 出発地選択 */}
            <Text style={styles.label}>出発地 / エリアを選択</Text>
            <TextInput
                style={styles.input}
                placeholder="出発地を入力..."
                placeholderTextColor="#888"
                value={departure}
                onChangeText={setDeparture}
            />

            {/* 検索ボタン */}
            <TouchableOpacity
                style={[
                    styles.searchButton,
                    (!departure || !spot) && { backgroundColor: "#ccc" }
                ]}
                onPress={handleSearch}
                disabled={!departure || !spot}
            >
                <Text style={styles.searchButtonText}>検索</Text>
            </TouchableOpacity>

            {/* カードリスト：元のまま残す */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {[...Array(3)].map((_, index) => (
                    <View key={index} style={styles.card}>
                        <View style={styles.thumbnail}>
                            <Text style={styles.thumbnailText}>地図のサムネイル</Text>
                        </View>
                        <View style={styles.cardBody}>
                            <Text style={styles.cardLabel}>
                                {index === 0 ? "詳細を見る" : "このプランで巡る"}
                            </Text>
                            <Text style={styles.cardTitle}>
                                {["新宿・池袋1日巡り", "秋葉原・上野1日", "渋谷・原宿1日"][index]}
                            </Text>
                            <View style={styles.radioGroup}>
                                <View style={styles.radio} />
                                <View style={styles.radio} />
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    // ...既存のまま
    container: { flex: 1, padding: 16, paddingTop: 48, backgroundColor: "#fff" },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
    title: { fontSize: 20, fontWeight: "bold" },
    icons: { flexDirection: "row", gap: 8 },
    icon: { fontSize: 20, marginHorizontal: 4 },
    label: { fontSize: 14, marginBottom: 4 },
    input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginBottom: 16 },
    searchButton: { backgroundColor: "black", borderRadius: 8, paddingVertical: 12, alignItems: "center", marginBottom: 16 },
    searchButtonText: { color: "#fff", fontWeight: "bold" },
    card: { width: 180, borderRadius: 8, borderWidth: 1, borderColor: "#ddd", marginRight: 12, overflow: "hidden", backgroundColor: "#f9f9f9" },
    thumbnail: { height: 100, backgroundColor: "#e0e0e0", justifyContent: "center", alignItems: "center" },
    thumbnailText: { color: "#444" },
    cardBody: { padding: 8 },
    cardLabel: { fontSize: 12, color: "#777" },
    cardTitle: { fontSize: 14, fontWeight: "bold", marginVertical: 4 },
    radioGroup: { flexDirection: "row", gap: 8 },
    radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: "#888" },
});

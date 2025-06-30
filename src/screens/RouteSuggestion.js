import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    FlatList,
} from "react-native";
import { API_BASE_URL } from "@env";

export default function RouteSuggestionScreen({ navigation }) {
    const [query, setQuery] = useState("");
    const [predictions, setPredictions] = useState([]);

    useEffect(() => {
        const fetchPredictions = async () => {
            if (!query) return setPredictions([]);
            try {
                const res = await fetch(`${API_BASE_URL}/places?input=${encodeURIComponent(query)}`);
                const data = await res.json();
                setPredictions(data);
            } catch (err) {
                console.warn("予測取得エラー:", err);
            }
        };
        const timeoutId = setTimeout(fetchPredictions, 300); // 入力に対して遅延
        return () => clearTimeout(timeoutId);
    }, [query]);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>AIによるルート提案</Text>
                <View style={styles.icons}>
                    <Text style={styles.icon}>🔍</Text>
                    <Text style={styles.icon}>🤍</Text>
                </View>
            </View>

            <Text style={styles.label}>出発地 / エリアを選択</Text>
            <TextInput
                style={styles.input}
                placeholder="出発地を入力..."
                placeholderTextColor="#888"
                value={query}
                onChangeText={setQuery}
            />

            {predictions.length > 0 && (
                <FlatList
                    data={predictions}
                    keyExtractor={(item, idx) => idx.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            onPress={() => {
                                setQuery(item.description);
                                setPredictions([]);
                            }}
                            style={styles.suggestionItem}
                        >
                            <Text>{item.description}</Text>
                        </TouchableOpacity>
                    )}
                />
            )}

            <TouchableOpacity
                style={styles.searchButton}
                onPress={() => navigation.navigate("RouteGuideScreen")}
            >
                <Text style={styles.searchButtonText}>検索</Text>
            </TouchableOpacity>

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
    container: {
        flex: 1,
        padding: 16,
        paddingTop: 48,
        backgroundColor: "#fff",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
    },
    icons: {
        flexDirection: "row",
        gap: 8,
    },
    icon: {
        fontSize: 20,
        marginHorizontal: 4,
    },
    label: {
        fontSize: 14,
        marginBottom: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
    },
    suggestionItem: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    searchButton: {
        backgroundColor: "black",
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: "center",
        marginBottom: 16,
    },
    searchButtonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    card: {
        width: 180,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ddd",
        marginRight: 12,
        overflow: "hidden",
        backgroundColor: "#f9f9f9",
    },
    thumbnail: {
        height: 100,
        backgroundColor: "#e0e0e0",
        justifyContent: "center",
        alignItems: "center",
    },
    thumbnailText: {
        color: "#444",
    },
    cardBody: {
        padding: 8,
    },
    cardLabel: {
        fontSize: 12,
        color: "#777",
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: "bold",
        marginVertical: 4,
    },
    radioGroup: {
        flexDirection: "row",
        gap: 8,
    },
    radio: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#888",
    },
});
import React, { useContext, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "@env";

export default function App({ navigation }) {
  const { user, setUser } = useContext(UserContext);

  const [nickname, setNickname] = useState(user?.nickname || "");
  const [email, setEmail] = useState(user?.email || "");
  const [genre, setGenre] = useState(user?.genre || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!user?.user_id) {
      Alert.alert("エラー", "ユーザーIDが見つかりません");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, email, genre }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "更新に失敗しました");

      setUser({ ...user, nickname, email, genre });

      Alert.alert("成功", "プロフィール情報を更新しました", [
        {
          text: "OK",
          onPress: () => navigation.navigate("Home"),
        },
      ]);
    } catch (error) {
      console.error("更新エラー:", error);
      Alert.alert("エラー", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("ログアウト", "本当にログアウトしますか？", [
      { text: "キャンセル" },
      {
        text: "ログアウト",
        style: "destructive",
        onPress: () => {
          setUser(null);
          navigation.reset({
            index: 0,
            routes: [{ name: "Login" }], // 👈 ログイン画面名
          });
        },
      },
    ]);
  };

  const handleDeleteAccount = async () => {
    Alert.alert("アカウント削除", "本当に削除しますか？", [
      { text: "キャンセル" },
      {
        text: "削除する",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(
              `${API_BASE_URL}/users/${user.user_id}`,
              { method: "DELETE" }
            );

            const data = await response.json();

            if (!response.ok)
              throw new Error(data.error || "削除に失敗しました");

            Alert.alert("削除完了", "アカウントを削除しました");
            setUser(null);
            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          } catch (err) {
            console.error("削除エラー:", err);
            Alert.alert("エラー", err.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.page}>
      <View style={styles.content}>
        <Text style={styles.title}>設定</Text>
      </View>

      <View style={styles.avatar}>
        <View style={styles.avatar2}></View>
        <View style={styles.profileInfo}>
          <Text style={styles.username}>{user?.nickname || "ゲスト"}</Text>
        </View>
      </View>

      <View style={styles.list}>
        <Text style={styles.label}>ニックネーム</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="ニックネームを入力"
        />

        <Text style={styles.label}>メールアドレス</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="メールアドレスを入力"
          keyboardType="email-address"
        />

        <Text style={styles.label}>興味ジャンル</Text>
        <TextInput
          style={styles.input}
          value={genre}
          onChangeText={setGenre}
          placeholder="例：アニメ、ミステリー、ホラー"
        />

        <TouchableOpacity
          style={[styles.saveButton, loading && { backgroundColor: "#aaa" }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? "保存中..." : "保存する"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondary} onPress={() => navigation.goBack()}>
          <Text style={styles.title9}>キャンセル</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondary} onPress={handleDeleteAccount}>
          <Text style={styles.title9}>アカウント削除</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primary} onPress={handleLogout}>
          <Text style={styles.title10}>ログアウト</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    backgroundColor: "#fff",
  },
  content: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  avatar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
  },
  avatar2: {
    width: 60,
    height: 60,
    backgroundColor: "#ccc",
    borderRadius: 30,
  },
  profileInfo: {
    marginLeft: 16,
  },
  username: {
    fontSize: 18,
    fontWeight: "bold",
  },
  list: {
    marginTop: 24,
  },
  label: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 4,
  },
  saveButton: {
    marginTop: 24,
    backgroundColor: "#28a745",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  secondary: {
    padding: 12,
    backgroundColor: "#eee",
    borderRadius: 8,
  },
  primary: {
    padding: 12,
    backgroundColor: "#007bff",
    borderRadius: 8,
  },
  title9: {
    fontSize: 14,
  },
  title10: {
    fontSize: 14,
    color: "white",
    fontWeight: "bold",
  },
});

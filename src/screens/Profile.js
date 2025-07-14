import React, { useContext, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "@env";

export default function App({ navigation }) {
  const { user, setUser } = useContext(UserContext);

  const [nickname, setNickname] = useState(user?.nickname || "");
  const [email, setEmail] = useState(user?.email || "");
  const [genre, setGenre] = useState(user?.genre || "");
  // アイコン画像（base64文字列/DBにあるもの）
  const [iconBase64, setIconBase64] = useState(user?.icon || null);
  // 画像選択直後のプレビュー用
  const [iconUri, setIconUri] = useState(null);
  const [loading, setLoading] = useState(false);

  // アイコン画像を選択
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('許可が必要', '画像を選ぶには写真ライブラリのアクセス許可が必要です');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    // expo-image-picker v14～：result.assets 配列で返ってくる
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setIconUri(result.assets[0].uri);
      setIconBase64(result.assets[0].base64);
    } else if (result.uri && result.base64) {
      // 古いexpo-image-picker
      setIconUri(result.uri);
      setIconBase64(result.base64);
    }
  };

  // 保存処理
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
        body: JSON.stringify({
          nickname,
          email,
          genre,
          iconBase64: iconBase64 || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "更新に失敗しました");

      setUser({
        ...user,
        nickname,
        email,
        genre,
        icon: iconBase64 || user.icon,
      });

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
            routes: [{ name: "Login" }],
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

      {/* アイコン画像の表示 */}
      <View style={styles.avatar}>
        {(iconBase64 || iconUri) ? (
          <Image
            source={{
              uri: iconUri
                ? iconUri
                : (iconBase64
                  ? `data:image/jpeg;base64,${iconBase64}`
                  : null),
            }}
            style={styles.avatar2}
          />
        ) : (
          <View style={styles.avatar2} />
        )}
        <View style={styles.profileInfo}>
          <Text style={styles.username}>{user?.nickname || "ゲスト"}</Text>
        </View>
      </View>
      {/* 画像変更ボタン */}
      <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
        <Text style={{ color: "#000", textAlign: "center" }}>アイコン画像を変更</Text>
      </TouchableOpacity>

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
  imageButton: {
    marginTop: 12,
    alignSelf: "flex-start",
    borderColor: "#ccc",
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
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

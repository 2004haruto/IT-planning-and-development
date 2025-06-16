import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
  StatusBar,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { API_BASE_URL } from "@env";

export default function RegisterScreen({ navigation }) {
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [iconUri, setIconUri] = useState(null);
  const [iconBase64, setIconBase64] = useState(null);
  const [genre, setGenre] = useState('');
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('許可が必要', '画像を選ぶには写真ライブラリのアクセス許可が必要です');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    console.log('ImagePicker result:', result);

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setIconUri(asset.uri);
      setIconBase64(asset.base64);
      console.log('画像選択成功:', asset.uri);
    } else {
      console.log('画像が選択されませんでした');
    }
  };

  const handleCreateAccount = async () => {
    if (nickname.length < 3) return Alert.alert('エラー', 'ニックネームは3文字以上で入力してください');
    if (!isValidEmail(email)) return Alert.alert('エラー', '正しいメールアドレスを入力してください');
    if (password.length < 8) return Alert.alert('エラー', 'パスワードは8文字以上で設定してください');

    setLoading(true);

    try {
      const response = await fetch('http://10.108.1.139:3000/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname,
          email,
          password,
          genre,
          iconBase64: iconBase64 || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('成功', 'アカウント作成に成功しました', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('登録失敗', data.error || '登録に失敗しました');
      }
    } catch (error) {
      Alert.alert('エラー', '通信に失敗しました');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>アカウント作成</Text>

        <Text style={styles.label}>ニックネーム</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="ニックネームを入力"
        />
        <Text style={styles.note}>3文字以上で入力してください</Text>

        <Text style={styles.label}>メールアドレス</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="メールアドレスを入力"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.note}>正しい形式で入力してください</Text>

        <Text style={styles.label}>パスワード</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="パスワードを入力"
          secureTextEntry
        />
        <Text style={styles.note}>8文字以上のパスワードを設定してください</Text>

        <Text style={styles.label}>アイコン画像（任意）</Text>
        {iconUri ? (
          <Image source={{ uri: iconUri }} style={styles.icon} />
        ) : (
          <Text style={styles.note}>未選択</Text>
        )}
        <TouchableOpacity onPress={pickImage} style={styles.imageButton}>
          <Text style={{ color: '#000' }}>画像を選択</Text>
        </TouchableOpacity>

        <Text style={styles.label}>興味ジャンル（任意）</Text>
        <TextInput
          style={styles.input}
          value={genre}
          onChangeText={setGenre}
          placeholder="興味のジャンルを入力"
        />

        <View style={styles.row}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={loading}
          >
            <Text style={styles.cancelText}>キャンセル</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCreateAccount}
            style={styles.createButton}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.createText}>アカウント作成</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: { padding: 20, flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 24, marginBottom: 20 },
  label: { fontWeight: 'bold', marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginTop: 5 },
  note: { fontSize: 12, color: '#666', marginBottom: 10 },
  icon: { width: 100, height: 100, borderRadius: 50, marginTop: 10 },
  imageButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#000',
    padding: 10,
    borderRadius: 5,
    flex: 1,
    marginRight: 10,
  },
  cancelText: { textAlign: 'center' },
  createButton: {
    backgroundColor: '#000',
    padding: 10,
    borderRadius: 5,
    flex: 1,
  },
  createText: { color: '#fff', textAlign: 'center' },
});

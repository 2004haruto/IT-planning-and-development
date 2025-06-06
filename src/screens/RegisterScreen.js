import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';

export default function RegisterScreen({ navigation }) {
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [icon, setIcon] = useState('');       // 任意：アイコンURL入力欄（あれば）
  const [genre, setGenre] = useState('');     // 任意：興味ジャンル入力欄（あれば）
  const [loading, setLoading] = useState(false);

  const isValidEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleCreateAccount = async () => {
    if (nickname.length < 3) {
      Alert.alert('エラー', 'ニックネームは3文字以上で入力してください');
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert('エラー', '正しいメールアドレスを入力してください');
      return;
    }
    if (password.length < 8) {
      Alert.alert('エラー', 'パスワードは8文字以上で設定してください');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://あなたのサーバーのアドレス/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname,
          email,
          password,
          icon: icon || null,
          genre: genre || null,
          // スタンプは送らずサーバーで自動設定（作成時間のタイムスタンプ）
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
    <View style={styles.container}>
      <Text style={styles.title}>アカウント作成</Text>

      <Text style={styles.label}>ニックネーム</Text>
      <TextInput
        style={styles.input}
        placeholder="ニックネームを入力"
        value={nickname}
        onChangeText={setNickname}
      />
      <Text style={styles.note}>3文字以上で入力してください</Text>

      <Text style={styles.label}>メールアドレス</Text>
      <TextInput
        style={styles.input}
        placeholder="メールアドレスを入力"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Text style={styles.note}>正しい形式で入力してください</Text>

      <Text style={styles.label}>パスワード</Text>
      <TextInput
        style={styles.input}
        placeholder="パスワードを入力"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Text style={styles.note}>8文字以上のパスワードを設定してください</Text>

      <Text style={styles.label}>アイコンURL（任意）</Text>
      <TextInput
        style={styles.input}
        placeholder="アイコンのURLを入力"
        value={icon}
        onChangeText={setIcon}
      />

      <Text style={styles.label}>興味ジャンル（任意）</Text>
      <TextInput
        style={styles.input}
        placeholder="興味のジャンルを入力"
        value={genre}
        onChangeText={setGenre}
      />

      <View style={styles.row}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton} disabled={loading}>
          <Text style={styles.cancelText}>キャンセル</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleCreateAccount} style={styles.createButton} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createText}>アカウント作成</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 24, marginBottom: 20 },
  label: { fontWeight: 'bold', marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginTop: 5 },
  note: { fontSize: 12, color: '#666', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  cancelButton: { borderWidth: 1, borderColor: '#000', padding: 10, borderRadius: 5, flex: 1, marginRight: 10 },
  cancelText: { textAlign: 'center' },
  createButton: { backgroundColor: '#000', padding: 10, borderRadius: 5, flex: 1 },
  createText: { color: '#fff', textAlign: 'center' },
});

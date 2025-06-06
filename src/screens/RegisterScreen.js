import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function RegisterScreen({ navigation }) {
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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

      <View style={styles.row}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton}>
          <Text style={styles.cancelText}>キャンセル</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.createButton}>
          <Text style={styles.createText}>アカウント作成</Text>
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
  cancelButton: { borderWidth: 1, borderColor: '#000', padding: 10, borderRadius: 5 },
  cancelText: { textAlign: 'center' },
  createButton: { backgroundColor: '#000', padding: 10, borderRadius: 5 },
  createText: { color: '#fff', textAlign: 'center' }
});
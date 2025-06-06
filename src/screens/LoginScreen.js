// screens/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // ここにログイン処理を追加する
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ログイン</Text>
      <Text style={styles.label}>メールアドレス</Text>
      <TextInput
        style={styles.input}
        placeholder="あなたのメールアドレスを入力"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Text style={styles.placeholder}>例: example@email.com</Text>

      <Text style={styles.label}>パスワード</Text>
      <TextInput
        style={styles.input}
        placeholder="あなたのパスワードを入力"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Text style={styles.placeholder}>パスワードは8文字以上</Text>

      <View style={styles.row}>
        <TouchableOpacity>
          <Text style={styles.link}>パスワードを忘れた？</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginText}>ログイン</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footerText}>アカウントをお持ちでないですか？</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerButton}>
        <Text style={styles.registerText}>アカウントを作成する</Text>
      </TouchableOpacity>
      <Text style={styles.note}>2分で無料で作成可能です</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 24, marginBottom: 20 },
  label: { fontWeight: 'bold', marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginTop: 5 },
  placeholder: { fontSize: 12, color: '#666', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 },
  link: { color: '#000', textDecorationLine: 'underline' },
  loginButton: { backgroundColor: '#000', padding: 10, borderRadius: 5 },
  loginText: { color: '#fff' },
  footerText: { marginTop: 30 },
  registerButton: { marginTop: 10, borderWidth: 1, borderColor: '#000', padding: 10, borderRadius: 5 },
  registerText: { textAlign: 'center' },
  note: { fontSize: 12, color: '#666', marginTop: 5 }
});
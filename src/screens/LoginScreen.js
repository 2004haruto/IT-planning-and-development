import React, { useState, useContext } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from "@env";
import { UserContext } from '../context/UserContext';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useContext(UserContext);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('エラー', 'メールアドレスとパスワードを入力してください');
      return;
    }

    try {
      console.log('ログインリクエスト送信:', { email, password });
      const response = await axios.post(`${API_BASE_URL}/login`, {
        email,
        password,
      });

      const data = response.data;
      console.log('ログイン成功:', data);

      // nickname 含む必要データをセット
      setUser({
        user_id: data.user.user_id,
        nickname: data.user.nickname,
        icon: data.user.icon,
        email: data.user.email
      });

      // 必要ならトークン保存
      // await AsyncStorage.setItem('token', data.token);

      // replace でログイン画面に戻れないようにする
      navigation.replace('Home');
      } catch (error) {
        // console.error('ログインエラー:', error);

        let message = 'ログインに失敗しました。メールアドレスとパスワードを確認してください';

        if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
          message = 'ネットワークがタイムアウトしました。接続状況を確認してください';
        } else if (error.response?.status === 401) {
          // 👈 ログイン失敗（メールまたはパスワードが間違っている）
          message = 'メールアドレスまたはパスワードが正しくありません';
        } else if (error.response?.data?.message) {
          message = error.response.data.message;
        } else if (error.message) {
          message = error.message;
        }

        Alert.alert('ログイン失敗', message);
      }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>ログイン</Text>

        <Text style={styles.label}>メールアドレス</Text>
        <TextInput
          style={styles.input}
          placeholder="あなたのメールアドレスを入力"
          keyboardType="email-address"
          autoCapitalize="none"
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  container: { padding: 20, flex: 1 },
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
  note: { fontSize: 12, color: '#666', marginTop: 5 },
});

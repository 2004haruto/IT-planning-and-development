// screens/LoginScreen.js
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
  StatusBar,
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
      const response = await axios.post(`${API_BASE_URL}/login`, {
        email,
        password,
      });

      const data = response.data;
      setUser(data.user);
      console.log('ログイン成功:', data);

      // 例: トークンやユーザー情報が返ってくる場合
      // await AsyncStorage.setItem('token', data.token);

      navigation.navigate('Home');
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'ログインに失敗しました。メールアドレスとパスワードを確認してください';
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
        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
          style={styles.registerButton}
        >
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: { fontSize: 24, marginBottom: 20 },
  label: { fontWeight: 'bold', marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginTop: 5,
  },
  placeholder: { fontSize: 12, color: '#666', marginBottom: 10 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  link: { color: '#000', textDecorationLine: 'underline' },
  loginButton: { backgroundColor: '#000', padding: 10, borderRadius: 5 },
  loginText: { color: '#fff' },
  footerText: { marginTop: 30 },
  registerButton: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#000',
    padding: 10,
    borderRadius: 5,
  },
  registerText: { textAlign: 'center' },
  note: { fontSize: 12, color: '#666', marginTop: 5 },
});

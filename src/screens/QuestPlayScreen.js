import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function QuestPlayScreen({ route, navigation }) {
  const { quest, spot_title, spot_id } = route.params || {};
  const [photo, setPhoto] = useState(null);

  // カメラで写真を撮る
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('カメラの使用許可がありません。設定から許可してください。');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
      base64: true,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setPhoto(result.assets[0]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.questTitle}>{quest?.title || 'クエスト名未設定'}</Text>
      <Text style={styles.questTask}>{quest?.task || 'クエスト内容未設定'}</Text>
      
      {spot_title && (
        <Text style={styles.spotInfo}>🎬 スポット: {spot_title}</Text>
      )}

      {spot_id && (
        <Text style={styles.spotInfo}>🆔 スポットID: {spot_id}</Text>
      )}

      {!photo ? (
        <View style={[styles.preview, styles.center]}>
          <Text style={{ color: '#999' }}>写真がまだありません</Text>
        </View>
      ) : (
        <Image source={{ uri: photo.uri }} style={styles.preview} />
      )}

      <TouchableOpacity style={styles.button} onPress={takePhoto}>
        <Text style={styles.buttonText}>📷 撮影する</Text>
      </TouchableOpacity>

      {photo && (
        <TouchableOpacity
          style={[styles.button, { backgroundColor: 'green' }]}
          onPress={() => navigation.navigate('ReviewPostScreen', {
            photo,
            spot_id,
            spot_title,
            quest_title: quest?.title,
          })}
        >
          <Text style={styles.buttonText}>📩 提出</Text>
        </TouchableOpacity>
      )}

      {photo && (
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#666' }]}
          onPress={() => setPhoto(null)}
        >
          <Text style={styles.buttonText}>↩ 撮り直す</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { justifyContent: 'center', alignItems: 'center' },
  questTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  questTask: { fontSize: 14, color: 'gray', marginBottom: 8 },
  spotInfo: { fontSize: 12, color: '#555', marginBottom: 4 },
  preview: {
    height: 300,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16 },
});

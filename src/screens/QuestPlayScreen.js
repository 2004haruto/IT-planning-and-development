import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Camera, useCameraPermissions, CameraType } from 'expo-camera';

export default function QuestPlayScreen({ route, navigation }) {
  const { quest } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState(null);
  const cameraRef = useRef(null);

  // カメラの許可がまだ未確認
  if (!permission) {
    return (
      <View style={styles.center}>
        <Text>カメラの許可状態を確認中...</Text>
      </View>
    );
  }

  // カメラの許可がない場合
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>カメラの使用許可がありません。</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>許可をリクエスト</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 撮影処理
  const takePhoto = async () => {
    if (cameraRef.current) {
      try {
        const result = await cameraRef.current.takePictureAsync({ base64: true });
        setPhoto(result);
      } catch (error) {
        console.error("撮影エラー:", error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.questTitle}>{quest?.title || 'クエスト名未設定'}</Text>
      <Text style={styles.questTask}>{quest?.task || 'クエスト内容未設定'}</Text>

      {!photo ? (
        <Camera
          ref={cameraRef}
          style={styles.camera}
          type={CameraType.back}
        />
      ) : (
        <Image source={{ uri: photo.uri }} style={styles.preview} />
      )}

      <TouchableOpacity style={styles.button} onPress={takePhoto}>
        <Text style={styles.buttonText}>📷 撮影する</Text>
      </TouchableOpacity>

      {photo && (
        <TouchableOpacity
          style={[styles.button, { backgroundColor: 'green' }]}
          onPress={() => navigation.navigate('ReviewPostScreen', { photo })}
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
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  questTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  questTask: { fontSize: 14, color: 'gray', marginBottom: 8 },
  camera: {
    height: 300,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },
  preview: {
    height: 300,
    borderRadius: 10,
    marginBottom: 16,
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

import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { API_BASE_URL } from '@env';

export default function SpotMapScreen({ navigation }) {
  const [region, setRegion] = useState({
    latitude: 35.6895,
    longitude: 139.6917,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('位置情報の許可が必要です');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const currentRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setRegion(currentRegion);
      fetchSpots(currentRegion);
    })();
  }, []);

  const fetchSpots = async (region) => {
    try {
      setLoading(true);
      setSelectedSpot(null);
      const res = await fetch(`${API_BASE_URL}/get_spots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude: region.latitude,
          longitude: region.longitude,
        }),
      });
      const data = await res.json();
      setSpots(data.spots || []);
    } catch (error) {
      console.warn('スポット取得失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.topContent}>
            <Text style={styles.topTitle}>周辺スポットマップ</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.inputLabel}>検索</Text>
          <TextInput style={styles.inputBox} placeholder="検索キーワードを入力" />
          <Text style={styles.infoText}>周辺スポットを検索</Text>

          <View style={styles.mapSection}>
            <MapView
              style={styles.map}
              region={region}
              onRegionChangeComplete={(newRegion) => {
                setRegion(newRegion);
                setTimeout(() => fetchSpots(newRegion), 300);
              }}
              showsUserLocation={true}
              loadingEnabled={true}
            >
              {spots.map((spot, index) => (
                <Marker
                  key={index}
                  coordinate={{ latitude: spot.lat, longitude: spot.lng }}
                  title={spot.title}
                  description={spot.description}
                  onPress={() => setSelectedSpot(spot)}
                />
              ))}
            </MapView>
            <Text style={styles.mapText}>
              {loading
                ? '聖地スポット読み込み中...'
                : '現在地と周辺の聖地巡礼スポットを地図上に表示します。'}
            </Text>
          </View>

          {selectedSpot && (
            <View style={styles.detailBox}>
              {selectedSpot.image_url && (
                <Image
                  source={{ uri: selectedSpot.image_url }}
                  style={{ width: '100%', height: 200, borderRadius: 8, marginBottom: 12 }}
                  resizeMode="cover"
                />
              )}
              <Text style={styles.detailTitle}>{selectedSpot.title}</Text>
              <Text style={styles.detailLocation}>📍 {selectedSpot.location}</Text>
              <Text style={styles.detailDescription}>{selectedSpot.description}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => navigation.navigate("LocationList", { keyword: selectedSpot.title })}
                  style={styles.detailButton}
                >
                  <Text style={styles.detailButtonText}>作品詳細</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSelectedSpot(null)} style={styles.closeButton}>
                  <Text style={styles.closeText}>閉じる</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomNav}>
          {navTabs.map((tab, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                if (tab.title === 'ホーム') navigation.navigate('Home');
                else if (tab.title === 'マップ') navigation.navigate('SpotMapScreen');
                else if (tab.title === 'お気に入り') navigation.navigate('FavoriteSpotScreen');
                else if (tab.title === 'クエスト') navigation.navigate('QuestScreen');
                else if (tab.title === '設定') navigation.navigate('SettingScreen');
              }}
              style={styles.tab}
            >
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={styles.tabLabel}>{tab.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const navTabs = [
  { icon: '🏠', title: 'ホーム' },
  { icon: '❤️', title: 'お気に入り' },
  { icon: '🗺️', title: 'マップ' },
  { icon: '🧭', title: 'クエスト' },
  { icon: '⚙️', title: '設定' },
];

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? 30 : 0 },
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 12, paddingBottom: 80 },
  topBar: { backgroundColor: '#fff', elevation: 4 },
  topContent: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  topTitle: { fontSize: 20, fontWeight: '500' },
  inputLabel: { marginTop: 16, fontSize: 14, fontWeight: '500' },
  inputBox: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 12, marginTop: 4 },
  infoText: { fontSize: 12, color: '#888', marginTop: 4 },
  mapSection: { alignItems: 'center', marginVertical: 16 },
  map: { width: '100%', height: 400, borderRadius: 8 },
  mapText: { marginTop: 8, fontSize: 14, textAlign: 'center' },
  detailBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  detailTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  detailLocation: { fontSize: 14, color: '#555', marginBottom: 4 },
  detailDescription: { fontSize: 13, color: '#333' },
  detailButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  detailButtonText: { fontSize: 12, color: '#fff' },
  closeButton: {
    backgroundColor: '#eee',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  closeText: { fontSize: 12, color: '#333' },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 1 : 8,
    borderTopWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  tab: { alignItems: 'center' },
  tabIcon: { fontSize: 24 },
  tabLabel: { fontSize: 12, marginTop: 4 },
});
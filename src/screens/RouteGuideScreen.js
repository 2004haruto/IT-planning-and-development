import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';

export default function RouteGuideScreen( { navigation } ) {
  return (
    <ScrollView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarContent}>
          <Image source={require('../assets/top0.png')} style={styles.iconLeft} />
          <Text style={styles.title}>ルート案内</Text>
        </View>
      </View>

      {/* Route Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ルート案内情報</Text>
        <Text style={styles.sectionSubtitle}>目的地までの詳細</Text>
        <View style={styles.routeInfoRow}>
          <View style={styles.routeImage} />
          <View style={styles.routeTextContainer}>
            <Text style={styles.routeTitle}>目的地名</Text>
            <View style={{ height: 24 }} />
            <Text style={styles.routeSubtitle}>目的地の詳細な説明が表示されます。</Text>
          </View>
        </View>
      </View>

      {/* Map Section */}
      <View style={styles.mapContainer}>
        <Image
          source={require('../assets/top0.png')}
          style={styles.mapImage}
          resizeMode="cover"
        />
        <Text style={styles.mapText}>選択した出発地から目的地までのルートを表示</Text>
        <Image
          source={require('../assets/top0.png')}
          style={styles.mapIcon}
        />
      </View>

      {/* Distance Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>移動時間と距離</Text>
        <Text style={styles.sectionSubtitle}>ルートの進行状況</Text>
        <View style={styles.metricsRow}>
          {[{ title: '距離', data: '5 km' }, { title: '移動時間', data: '12分' }, { title: '到着予定時刻', data: '14:30' }].map((item, index) => (
            <View key={index} style={styles.metricBox}>
              <Text style={styles.metricTitle}>{item.title}</Text>
              <Text style={styles.metricData}>{item.data}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Transportation Chips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>交通手段</Text>
        <View style={styles.transportRow}>
          {[{ icon: '🚗', label: '車' }, { icon: '🚶', label: '徒歩' }, { icon: '🚲', label: '自転車' }].map((item, index) => (
            <View key={index} style={styles.chip}>
              <View style={styles.chipIconWrapper}>
                <Text style={styles.chipIcon}>{item.icon}</Text>
              </View>
              <Text style={styles.chipLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Recommended Spots */}
      <View style={styles.recommendContainer}>
        <View style={styles.recommendBox}>
          <Text style={styles.recommendText}>ルート途中のおすすめスポット画像</Text>
          <View style={styles.paginationRow}>
            <View style={styles.paginationActive} />
            <View style={styles.paginationDot} />
            <View style={styles.paginationDot} />
            <View style={styles.paginationDot} />
          </View>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>経路をコピー</Text></TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>交通状況を確認</Text></TouchableOpacity>
        <TouchableOpacity  onPress={() => navigation.navigate('SpotSelection')} style={styles.primaryButton}><Text style={styles.primaryButtonText}>ナビ開始</Text></TouchableOpacity>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {[{ icon: '🏠', label: 'ホーム' }, { icon: '🗺️', label: 'ルート案内' }, { icon: '⭐', label: 'お気に入り' }, { icon: '👤', label: 'マイページ' }].map((item, index) => (
          <View key={index} style={styles.navItem}>
            <Text style={styles.navIcon}>{item.icon}</Text>
            <Text style={styles.navLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  topBar: { shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { height: 1 }, shadowRadius: 2, elevation: 2 },
  topBarContent: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8 },
  iconLeft: { width: 24, height: 24, marginRight: 8 },
  title: { fontSize: 18, fontWeight: '500' },
  section: { paddingHorizontal: 12, marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '500' },
  sectionSubtitle: { fontSize: 12, color: '#666' },
  routeInfoRow: { flexDirection: 'row', marginTop: 8 },
  routeImage: { width: 80, height: 80, backgroundColor: '#ddd', marginRight: 12 },
  routeTextContainer: { flex: 1 },
  routeTitle: { fontSize: 14, fontWeight: '500' },
  routeSubtitle: { fontSize: 12, color: '#333' },
  mapContainer: { height: 200, borderRadius: 8, backgroundColor: '#ddd', overflow: 'hidden', justifyContent: 'center', alignItems: 'center', marginHorizontal: 12, marginTop: 16, position: 'relative' },
  mapImage: { width: '100%', height: '100%' },
  mapText: { position: 'absolute', color: '#000', textAlign: 'center', paddingHorizontal: 16 },
  mapIcon: { width: 24, height: 24, position: 'absolute', top: '50%', left: '50%', marginTop: -12, marginLeft: -12 },
  metricsRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  metricBox: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, width: 100 },
  metricTitle: { fontSize: 12, color: '#666' },
  metricData: { fontSize: 18, fontWeight: '500' },
  transportRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, width: 100 },
  chipIconWrapper: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  chipIcon: { fontSize: 16 },
  chipLabel: { fontSize: 14 },
  recommendContainer: { height: 120, paddingHorizontal: 12, marginTop: 16 },
  recommendBox: { flex: 1, backgroundColor: '#ddd', borderRadius: 8, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  recommendText: { fontSize: 14, fontWeight: '500' },
  paginationRow: { flexDirection: 'row', position: 'absolute', bottom: 8, gap: 4 },
  paginationActive: { width: 20, height: 4, borderRadius: 2, backgroundColor: '#fff' },
  paginationDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#999' },
  secondaryButton: { borderWidth: 1, borderColor: '#000', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  secondaryButtonText: { fontSize: 16, color: '#000' },
  primaryButton: { backgroundColor: '#000', padding: 12, borderRadius: 8, alignItems: 'center' },
  primaryButtonText: { fontSize: 16, color: '#fff' },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderColor: '#eee', paddingVertical: 8, marginTop: 24 },
  navItem: { alignItems: 'center' },
  navIcon: { fontSize: 20 },
  navLabel: { fontSize: 10 }
});
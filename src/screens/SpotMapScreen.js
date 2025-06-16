import React from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function SpotMapScreen( { navigation } ) {
  return (
    <View style={styles.container}>
      {/* トップバー */}
      <View style={styles.topBar}>
        <View style={styles.topContent}>
          <Image source={require('../assets/top0.png')} style={styles.icon} />
          <Text style={styles.topTitle}>周辺スポットマップ</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* カテゴリ絞り込み */}
        <Text style={styles.sectionTitle}>カテゴリで絞り込み</Text>
        <View style={styles.row}>
          <CategoryChip emoji="🍽️" label="レストラン" />
          <CategoryChip emoji="🏞️" label="公園" />
        </View>
        <View style={styles.row}>
          <CategoryChip emoji="🛍️" label="ショッピング" />
          <CategoryChip emoji="🏨" label="ホテル" />
        </View>

        {/* 検索欄 */}
        <Text style={styles.inputLabel}>検索</Text>
        <TextInput style={styles.inputBox} placeholder="検索キーワードを入力" />
        <Text style={styles.infoText}>周辺スポットを検索</Text>

        {/* 地図セクション */}
        <View style={styles.mapSection}>
          <Image source={require('../assets/top0.png')} style={styles.mapImage} />
          <Text style={styles.mapText}>現在地と周辺のスポットを地図上で表示します。</Text>
        </View>

        {/* おすすめスポット */}
        <Text style={styles.sectionTitle}>おすすめスポット</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <SpotCard title="美味しい寿司" tag="日本料理" name="寿司屋" rating="★★★★☆" />
          <SpotCard title="美しい風景" tag="公園" name="中央公園" rating="開放時間: 6:00-18:00" />
          <SpotCard title="おしゃれな店内" tag="ショッピング" name="ショッピングモール" rating="★★★★" />
        </ScrollView>
      </ScrollView>

      {/* ボトムナビ */}
      <View style={styles.bottomNav}>
        <BottomTab icon="🏠" label="ホーム" />
        <BottomTab icon="🗺️" label="マップ" />
        <BottomTab icon="❤️" label="お気に入り" />
        <BottomTab icon="👤" label="プロフィール" />
      </View>
    </View>
  );
}

// カテゴリチップ
function CategoryChip({ emoji, label }) {
  return (
    <TouchableOpacity style={styles.chip}>
      <View style={styles.chipIconWrapper}>
        <Text style={styles.chipIcon}>{emoji}</Text>
      </View>
      <Text style={styles.chipLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

// スポットカード
function SpotCard({ title, tag, name, rating }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardTag}>{tag}</Text>
      <Text style={styles.cardName}>{name}</Text>
      <Text style={styles.cardRating}>{rating}</Text>
    </View>
  );
}

// ボトムタブ
function BottomTab({ icon, label }) {
  return (
    <View style={styles.tab}>
      <Text style={styles.tabIcon}>{icon}</Text>
      <Text style={styles.tabLabel}>{label}</Text>
    </View>
  );
}

// スタイル定義
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scroll: {
    padding: 12,
  },
  topBar: {
    backgroundColor: '#fff',
    elevation: 4,
  },
  topImage: {
    height: 24,
    width: '100%',
  },
  topContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  topTitle: {
    fontSize: 20,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    gap: 8,
  },
  chipIconWrapper: {
    backgroundColor: '#eee',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipIcon: {
    fontSize: 20,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputLabel: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '500',
  },
  inputBox: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginTop: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  mapSection: {
    alignItems: 'center',
    marginVertical: 16,
  },
  mapImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  mapText: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  card: {
    width: 200,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  cardTag: {
    fontSize: 12,
    color: '#666',
  },
  cardName: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
  },
  cardRating: {
    fontSize: 12,
    color: '#444',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#eee',
  },
  tab: {
    alignItems: 'center',
  },
  tabIcon: {
    fontSize: 24,
  },
  tabLabel: {
    fontSize: 12,
  },
});

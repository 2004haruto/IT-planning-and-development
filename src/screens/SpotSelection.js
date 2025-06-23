// QuestScreen.js
import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';

export default function QuestScreen( { navigation } ) {
  return (
    <ScrollView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Image source={require('../assets/top0.png')} style={styles.topIcon} />
        <View style={styles.topContent}>
          <Image source={require('../assets/top0.png')} style={styles.leftIcon} />
          <Text style={styles.title}>スポット選択</Text>
        </View>
      </View>

      {/* Spot Quests Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>スポットに基づくクエスト</Text>
        <View style={styles.cardRow}>
          {[2, 3].map((reward, index) => (
            <View key={index} style={styles.card}>
              <View style={styles.imageContainer}>
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imageTitle}>{index === 0 ? 'スポットの写真' : 'スポットの景色'}</Text>
                  <View style={styles.tag}><Text style={styles.tagText}>報酬: スタンプ{reward}個</Text></View>
                </View>
              </View>
              <View style={styles.textContent}>
                <Text style={styles.cardTitle}>{index === 0 ? 'スポットAの写真を撮ろう' : 'スポットBを訪れよう'}</Text>
                <Text style={styles.cardSubtitle}>進行状況: 0/1</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Quest Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>クエストの詳細</Text>
        {[{
          icon: '📷', title: 'スポットAの写真を撮ろう', task: 'スポットAの画像をアップロード'
        }, {
          icon: '🗺️', title: 'スポットBを訪れよう', task: 'スポットBを訪れて写真を撮影'
        }].map((quest, idx) => (
          <View key={idx} style={styles.questItem}>
            <View style={styles.iconFrame}><Text style={styles.iconText}>{quest.icon}</Text></View>
            <View style={styles.questTextWrapper}>
              <Text style={styles.questTitle}>{quest.title}</Text>
              <Text style={styles.questTask}>{quest.task}</Text>
            </View>
            <Text style={styles.questProgress}>進捗: 0/1</Text>
          </View>
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.buttonWrapper}>
        <TouchableOpacity style={styles.secondaryButton}><Text style={styles.secondaryText}>クエストの説明</Text></TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton}><Text style={styles.secondaryText}>キャンセル</Text></TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('ReviewPostScreen')}><Text style={styles.primaryText}>クエストを開始</Text></TouchableOpacity>
      </View>

      {/* Progress Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>進行状況</Text>
        <View style={styles.cardRow}>
          {[['達成済み', 0], ['未達成', 2]].map(([label, count], i) => (
            <View key={i} style={styles.metricCard}>
              <Text style={styles.metricTitle}>{label}</Text>
              <Text style={styles.metricValue}>{count}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {['🏠 ホーム', '🌟 クエスト', '🔍 検索', '👤 プロフィール'].map((item, i) => {
          const [icon, label] = item.split(' ');
          return (
            <View key={i} style={styles.tab}>
              <Text style={styles.tabIcon}>{icon}</Text>
              <Text style={styles.tabText}>{label}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', flex: 1 },
  topBar: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6 },
  topIcon: { height: 24, width: '100%', resizeMode: 'contain' },
  topContent: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  leftIcon: { width: 24, height: 24, marginRight: 8 },
  title: { fontSize: 20, fontWeight: '500', flex: 1 },
  section: { paddingHorizontal: 12, marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '500', marginBottom: 8 },
  cardRow: { flexDirection: 'row', gap: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, flex: 1 },
  imageContainer: { height: 164 },
  imagePlaceholder: { backgroundColor: '#eee', flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageTitle: { fontSize: 12 },
  tag: { position: 'absolute', top: 0, left: 0, backgroundColor: '#eee', borderTopLeftRadius: 6, borderBottomRightRadius: 6, padding: 4 },
  tagText: { fontSize: 12, fontWeight: '500' },
  textContent: { padding: 8 },
  cardTitle: { fontSize: 12 },
  cardSubtitle: { fontSize: 16, fontWeight: '500' },
  questItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  iconFrame: { backgroundColor: '#eee', borderRadius: 16, width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  iconText: { fontSize: 20 },
  questTextWrapper: { flex: 1, paddingLeft: 8 },
  questTitle: { fontSize: 14 },
  questTask: { fontSize: 12, color: 'gray' },
  questProgress: { fontSize: 14, fontWeight: '500' },
  buttonWrapper: { paddingHorizontal: 12, gap: 8, marginTop: 16 },
  secondaryButton: { borderWidth: 1, borderColor: '#000', borderRadius: 8, padding: 12, alignItems: 'center' },
  secondaryText: { fontSize: 16 },
  primaryButton: { backgroundColor: '#000', borderRadius: 8, padding: 12, alignItems: 'center' },
  primaryText: { fontSize: 16, color: '#fff' },
  metricCard: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 12, flex: 1 },
  metricTitle: { fontSize: 14, color: 'gray' },
  metricValue: { fontSize: 20, fontWeight: '500' },
  bottomNav: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#ccc', paddingVertical: 8, justifyContent: 'space-around' },
  tab: { alignItems: 'center' },
  tabIcon: { fontSize: 20 },
  tabText: { fontSize: 10 },
});

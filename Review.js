import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

// PNGに変換した画像ファイルを使う（例: top0.png, ic-left0.png）
export default function Review({ style }) {
    return (
    <View style={[styles.container, style]}>
      {/* Top Bar */}
    <View style={styles.topBar}>
        <Image source={require('./assets/icon.png')} style={styles.topImage} />
        <View style={styles.content}>
        <Image source={require('./assets/icon.png')} style={styles.iconLeft} />
        <Text style={styles.title}>レビュー投稿</Text>
        </View>
    </View>

      {/* Input Section */}
    <View style={styles.input}>
        <Text style={styles.title2}>レビュー内容</Text>
        <View style={styles.textField}>
        <Text style={styles.text}>あなたのレビューをここに記入してください...</Text>
        </View>
        <Text style={styles.info}>最大500文字</Text>
    </View>

      {/* Rating Selection */}
    <View style={styles.selection}>
        <Text style={styles.title2}>評価を選択</Text>
        <View style={styles.buttonRow}>
        {['⭐️⭐️⭐️⭐️⭐️', '⭐️⭐️⭐️⭐️', '⭐️⭐️⭐️', '⭐️⭐️', '⭐️'].map((stars, index) => (
            <View style={index < 2 ? styles.chip : styles.chip2} key={index}>
            <Text style={styles.text2}>{stars}</Text>
            </View>
        ))}
        </View>
        <Text style={styles.info}>星の数で評価してください</Text>
    </View>

      {/* Buttons */}
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondary}>
        <Text style={styles.title3}>キャンセル</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primary}>
        <Text style={styles.title4}>投稿する</Text>
        </TouchableOpacity>
    </View>

      {/* Bottom Navigation */}
    <View style={styles.bottomNav}>
        {['🏠 ホーム', '🔍 検索', '✉️ メッセージ', '⚙️ 設定'].map((label, index) => {
        const [icon, title] = label.split(' ');
        return (
            <View style={styles.tab} key={index}>
                <Text style={styles.icon}>{icon}</Text>
                <Text style={styles.title5}>{title}</Text>
            </View>
        );
        })}
    </View>
    </View>
    );
}

const styles = StyleSheet.create({
    container: {
    backgroundColor: '#ffffff',
    paddingBottom: 62,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    },
    topBar: {
    width: '100%',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
    },
    topImage: {
    width: '100%',
    height: 24,
    resizeMode: 'contain',
    },
    content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    },
    iconLeft: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    },
    title: {
    fontSize: 20,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
    },
    input: {
    paddingHorizontal: 12,
    width: '100%',
    gap: 4,
    },
    title2: {
    fontSize: 14,
    fontWeight: '500',
    },
    textField: {
    borderColor: 'rgba(0,0,0,0.1)',
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginTop: 4,
    },
    text: {
    color: 'rgba(0,0,0,0.5)',
    fontSize: 14,
    },
    info: {
    fontSize: 12,
    color: 'rgba(0,0,0,0.5)',
    marginTop: 4,
    },
    selection: {
    paddingHorizontal: 12,
    width: '100%',
    gap: 4,
    },
    chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 4,
    },
    chip: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    },
    chip2: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
    padding: 8,
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
    },
    text2: {
    fontSize: 14,
    },
    buttonRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    width: '100%',
    },
    secondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    },
    title3: {
    fontSize: 16,
    fontWeight: '500',
    },
    primary: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    },
    title4: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    },
    bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
    },
    tab: {
    flex: 1,
    alignItems: 'center',
    padding: 4,
    },
    icon: {
    fontSize: 20,
    },
    title5: {
    fontSize: 10,
    },
});

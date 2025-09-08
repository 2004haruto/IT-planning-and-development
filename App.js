import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { UserProvider } from './src/context/UserContext';

// 画面インポート
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import LocationListScreen from './src/screens/LocationListScreen';
import SpotInformation from './src/screens/SpotInformation';
import SpotMapScreen from './src/screens/SpotMapScreen';
import RouteSuggestion from './src/screens/RouteSuggestion';
import RouteGuideScreen from './src/screens/RouteGuideScreen';
import SpotSelection from './src/screens/SpotSelection';
import QuestScreen from './src/screens/QuestScreen';
import ReviewPostScreen from './src/screens/ReviewPostScreen';
import FavoriteSpotsScreen from './src/screens/FavoriteSpotScreen';
import QuestPlayScreen from './src/screens/QuestPlayScreen';
import Profile from './src/screens/Profile';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// タイトルと絵文字を対応づけ
const getTabEmoji = (routeName) => {
  switch (routeName) {
    case 'HomeTab':
      return '🏠';
    case 'FavoriteTab':
      return '❤️';
    case 'MapTab':
      return '🗺️';
    case 'QuestTab':
      return '🧭';
    case 'ProfileTab':
      return '⚙️';
    default:
      return '❓';
  }
};

const getTabLabel = (routeName) => {
  switch (routeName) {
    case 'HomeTab':
      return 'ホーム';
    case 'FavoriteTab':
      return 'お気に入り';
    case 'MapTab':
      return 'マップ';
    case 'QuestTab':
      return 'クエスト';
    case 'ProfileTab':
      return '設定';
    default:
      return '';
  }
};

// ✅ Bottom Tabs コンポーネント
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Text style={{ fontSize: size, color }}>{getTabEmoji(route.name)}</Text>
        ),
        tabBarLabel: getTabLabel(route.name),
        tabBarActiveTintColor: 'black',
        tabBarInactiveTintColor: 'gray',

        // ▼ タブバーのスタイル調整
        tabBarStyle: {
          backgroundColor: '#fff',
          height: 90,               // ← 高さをさらにアップ
          paddingBottom: 24,        // ← 下により多くの余白を追加
          paddingTop: 12,           // ← 上にもゆとりを追加
          borderTopWidth: 0.5,
          borderColor: '#ccc',
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="FavoriteTab" component={FavoriteSpotsScreen} />
      <Tab.Screen name="MapTab" component={SpotMapScreen} />
      <Tab.Screen name="QuestTab" component={QuestScreen} />
      
      <Tab.Screen name="ProfileTab" component={Profile} />
    </Tab.Navigator>
  );
}


// ✅ App.js 本体
export default function App() {
  return (
    <UserProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />

          {/* 詳細・個別画面たち */}
          <Stack.Screen name="LocationList" component={LocationListScreen} />
          <Stack.Screen name="SpotInformation" component={SpotInformation} />
          <Stack.Screen name="RouteSuggestion" component={RouteSuggestion} />
          <Stack.Screen name="RouteGuideScreen" component={RouteGuideScreen} />
          <Stack.Screen name="SpotSelection" component={SpotSelection} />
          <Stack.Screen name="ReviewPostScreen" component={ReviewPostScreen} />
          <Stack.Screen name="QuestPlayScreen" component={QuestPlayScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}

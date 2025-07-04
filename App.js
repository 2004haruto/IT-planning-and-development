import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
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
import { UserProvider } from './src/context/UserContext';
import MyPageScreen from './src/screens/MyPageScreen';  

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <UserProvider>
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="LocationList" component={LocationListScreen} />
        <Stack.Screen name="SpotInformation" component={SpotInformation} />
        <Stack.Screen name="SpotMapScreen" component={SpotMapScreen} />
        <Stack.Screen name="RouteSuggestion" component={RouteSuggestion} />
        <Stack.Screen name="RouteGuideScreen" component={RouteGuideScreen} />
        <Stack.Screen name="SpotSelection" component={SpotSelection} />
        <Stack.Screen name="QuestScreen" component={QuestScreen} />
        <Stack.Screen name="ReviewPostScreen" component={ReviewPostScreen} />
        <Stack.Screen name="FavoriteSpotScreen" component={FavoriteSpotsScreen} />
        <Stack.Screen name="QuestPlayScreen" component={QuestPlayScreen} />
        <Stack.Screen name="Profile" component={Profile} />
      </Stack.Navigator>
    </NavigationContainer>
    </UserProvider>
  );
}


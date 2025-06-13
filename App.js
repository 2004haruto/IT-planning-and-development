import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import LocationListScreen from './src/screens/LocationListScreen';
import ReviewPostScreen from './src/screens/ReviewPostScreen';
import SpotInformation from './src/screens/SpotInformation'; // ← ここ追加！
import { UserProvider } from './src/context/UserContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <UserProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="LocationList" component={LocationListScreen} />
          <Stack.Screen name="ReviewPost" component={ReviewPostScreen} />
          <Stack.Screen name="SpotInformation" component={SpotInformation} options={{ title: 'スポット詳細' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}


import { ActivityIndicator, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { CartProvider, useCart } from "./src/context/CartContext";
import { FavoritesProvider, useFavorites } from "./src/context/FavoritesContext";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import AuthScreen from "./src/screens/AuthScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ProductDetailsScreen from "./src/screens/ProductDetailsScreen";
import FavoritesScreen from "./src/screens/FavoritesScreen";
import CartScreen from "./src/screens/CartScreen";
import BuyerOrdersScreen from "./src/screens/BuyerOrdersScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import SellerOrdersScreen from "./src/screens/SellerOrdersScreen";
import SellerBooksScreen from "./src/screens/SellerBooksScreen";
import BookFormScreen from "./src/screens/BookFormScreen";
import { colors } from "./src/theme";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const icon = (emoji) => ({ focused }) => <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;

const tabOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.green,
  tabBarInactiveTintColor: colors.grey,
  tabBarLabelStyle: { fontWeight: "600", fontSize: 11 },
  tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line, height: 68, paddingTop: 6, paddingBottom: 12 },
};

function BuyerTabs() {
  const { count } = useCart();
  const { items } = useFavorites();
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Books" component={HomeScreen} options={{ tabBarIcon: icon("📚") }} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} options={{ tabBarIcon: icon("♥️"), tabBarBadge: items.length > 0 ? items.length : undefined }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarIcon: icon("🛒"), tabBarBadge: count > 0 ? count : undefined }} />
      <Tab.Screen name="Orders" component={BuyerOrdersScreen} options={{ tabBarIcon: icon("📦") }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: icon("👤") }} />
    </Tab.Navigator>
  );
}

function SellerTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Requests" component={SellerOrdersScreen} options={{ tabBarIcon: icon("📥") }} />
      <Tab.Screen name="MyBooks" component={SellerBooksScreen} options={{ tabBarLabel: "My books", tabBarIcon: icon("📚") }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: icon("👤") }} />
    </Tab.Navigator>
  );
}

const stackHeader = {
  headerStyle: { backgroundColor: colors.white },
  headerTintColor: colors.green,
  headerTitleStyle: { fontWeight: "700", color: colors.ink },
  headerShadowVisible: false,
};

function Root() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.green, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style={user ? "dark" : "light"} />
      <Stack.Navigator screenOptions={stackHeader}>
        {!user ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
          </>
        ) : user.role === "admin" ? (
          <>
            <Stack.Screen name="SellerTabs" component={SellerTabs} options={{ headerShown: false }} />
            <Stack.Screen name="BookForm" component={BookFormScreen} options={({ route }) => ({ title: route.params?.book ? "Edit book" : "Add a book" })} />
          </>
        ) : (
          <>
            <Stack.Screen name="BuyerTabs" component={BuyerTabs} options={{ headerShown: false }} />
            <Stack.Screen name="Details" component={ProductDetailsScreen} options={({ route }) => ({ title: route.params?.name || "Book" })} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <Root />
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { FontAwesome } from '@expo/vector-icons';

// ---------------------------
//        AUTH SCREENS
// ---------------------------
import Login from "./auth/Login";


// ---------------------------
//        MAIN APP SCREENS
// ---------------------------
import Home from "./pages/Home";
import About from "./pages/About";
import Booking from "./pages/Booking";
import Routes from "./pages/Routes";
import Profile from "./pages/Profile";
import Registration from "./auth/Registration";
import ScheduleSelection from "./pages/ScheduleSelection";
import SeatSelection from "./pages/SeatSelection";
import StopSelection from "./pages/StopSelection";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ---------------------------
//        MAIN TABS COMPONENT
// ---------------------------
function MainTabs({ onLogout }) {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'About') {
            iconName = 'info-circle';
          } else if (route.name === 'Booking') {
            iconName = 'calendar';
          } else if (route.name === 'Routes') {
            iconName = 'map';
          } else if (route.name === 'Profile') {
            iconName = 'user';
          }
          return <FontAwesome name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF7675',
        tabBarInactiveTintColor: 'gray',
        tabBarLabelStyle: {
          fontSize: 11,
          marginBottom: 2,
        },
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: 5 + insets.bottom,
          paddingTop: 5,
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <Home {...props} onLogout={onLogout} />}
      </Tab.Screen>
      <Tab.Screen name="About" component={About} />
      <Tab.Screen name="Booking" component={Booking} />
      <Tab.Screen name="Routes" component={Routes} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

// ---------------------------
//        MAIN APP
// ---------------------------
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    checkLogin();
  }, []);

  const checkLogin = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const user = await AsyncStorage.getItem("userData");
      
      if (token && user) {
        setLoggedIn(true);
        setUserData(JSON.parse(user));
      } else {
        setLoggedIn(false);
        setUserData(null);
      }
    } catch (error) {
      console.log("Check login error:", error);
      setLoggedIn(false);
      setUserData(null);
    }
  };

  const handleLogout = async () => {
    try {
      // Clear all storage
      await AsyncStorage.multiRemove([
        "token",
        "userData"
      ]);
      setLoggedIn(false);
      setUserData(null);
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  const handleLoginSuccess = async () => {
    const token = await AsyncStorage.getItem("token");
    const user = await AsyncStorage.getItem("userData");
    setLoggedIn(!!token);
    setUserData(JSON.parse(user || "{}"));
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {loggedIn ? (
              <>
                {/* MAIN APP TABS */}
                <Stack.Screen name="MainTabs">
                  {(props) => (
                    <MainTabs {...props} onLogout={handleLogout} />
                  )}
                </Stack.Screen>
                
                {/* STACK SCREENS (Not in tabs) */}
                <Stack.Screen 
                  name="ScheduleSelection" 
                  component={ScheduleSelection}
                  options={{
                    headerShown: false,
                    presentation: 'card',
                  }}
                />
                <Stack.Screen 
                  name="SeatSelection" 
                  component={SeatSelection}
                  options={{
                    headerShown: false,
                    presentation: 'card',
                  }}
                />
                <Stack.Screen 
                  name="StopSelection" 
                  component={StopSelection}
                  options={{
                    headerShown: false,
                    presentation: 'card',
                  }}
                />
              </>
            ) : (
              <>
                {/* AUTH SCREENS */}
                <Stack.Screen name="Login">
                  {(props) => (
                    <Login {...props} onLoginSuccess={handleLoginSuccess} />
                  )}
                </Stack.Screen>
                <Stack.Screen name="Registration" component={Registration} />
              </>
            )}
          </Stack.Navigator>
        </SafeAreaView>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
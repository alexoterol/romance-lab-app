import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import ReviewScreen from "../screens/ReviewScreen";
import LessonScreen from "../screens/LessonScreen";
import SavedScreen from "../screens/SavedScreen";
import ProgressScreen from "../screens/ProgressScreen";
import { colors } from "../theme";

export type RootStackParamList = {
  Home: undefined;
  Review: undefined;
  Lesson: { topicId: string };
  Saved: undefined;
  Progress: undefined;
};

const Tab = createBottomTabNavigator<RootStackParamList>();
// Home gets its own stack so a lesson can be pushed on top of it with a back button,
// without complicating the tab bar itself.
const HomeStack = createNativeStackNavigator<RootStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerTintColor: colors.primary }}>
      <HomeStack.Screen name="Home" component={HomeScreen} options={{ title: "Romanica" }} />
      <HomeStack.Screen name="Lesson" component={LessonScreen} options={{ title: "Lesson" }} />
    </HomeStack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
        }}
      >
        <Tab.Screen name="Home" component={HomeStackNavigator} options={{ title: "Home" }} />
        <Tab.Screen name="Review" component={ReviewScreen} options={{ title: "Review", headerShown: true }} />
        <Tab.Screen name="Saved" component={SavedScreen} options={{ title: "Saved", headerShown: true }} />
        <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: "Progress", headerShown: true }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

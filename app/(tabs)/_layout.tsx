import { Tabs } from 'expo-router';
import React from 'react';
import { View, type ColorValue } from 'react-native';

import { Icon, type IconName } from '../../src/components/ui/Icon';
import { Text } from '../../src/components/ui/Text';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function TabsLayout() {
  const theme = useTheme();
  const { dueCount } = useProgress();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 6,
          // A hairline border instead of the platform shadow, per the brief.
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          ...theme.typography.caption,
          marginBottom: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Learn',
          tabBarIcon: ({ color }) => <TabIcon name="compass" color={color} />,
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Review',
          tabBarIcon: ({ color }) => <TabIcon name="repeat" color={color} badge={dueCount} />,
        }}
      />
      <Tabs.Screen
        name="course"
        options={{
          title: 'Course',
          tabBarIcon: ({ color }) => <TabIcon name="layout-list" color={color} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => <TabIcon name="chart-column" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon name="user" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabIcon({ name, color, badge = 0 }: { name: IconName; color: ColorValue; badge?: number }) {
  const theme = useTheme();

  return (
    <View>
      <Icon name={name} size={22} color={String(color)} />
      {badge > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: -6,
            right: -12,
            minWidth: 18,
            height: 18,
            paddingHorizontal: 4,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text variant="captionStrong" color="onAccent" style={{ fontSize: 10, lineHeight: 14 }}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

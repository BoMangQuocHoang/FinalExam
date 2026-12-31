import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LoadingView } from '../components/StateViews';
import { useAuth } from '../hooks/useAuth';
import { ChecklistScreen } from '../screens/ChecklistScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MySubmissionsScreen } from '../screens/MySubmissionsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { QuestionsScreen } from '../screens/QuestionsScreen';
import { SubmissionDetailScreen } from '../screens/SubmissionDetailScreen';
import { SubmissionFormScreen } from '../screens/SubmissionFormScreen';
import { TaskDetailScreen } from '../screens/TaskDetailScreen';
import { COLORS } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const TAB_ICONS = {
    ChecklistTab: ['checkbox', 'checkbox-outline'],
    SubmissionsTab: ['document-text', 'document-text-outline'],
    QuestionsTab: ['chatbubbles', 'chatbubbles-outline'],
    FavoritesTab: ['bookmark', 'bookmark-outline'],
    ProfileTab: ['person', 'person-outline'],
  };

  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        headerStyle: { backgroundColor: COLORS.surface },
        headerTitleStyle: { fontWeight: '700', color: COLORS.text },
        headerLeft:
          route.name === 'ChecklistTab'
            ? undefined
            : () => (
                <Pressable
                  onPress={() => navigation.navigate('ChecklistTab')}
                  style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 12, gap: 4 }}
                >
                  <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
                  <Text style={{ color: COLORS.primary, fontWeight: '600', fontSize: 14 }}>Quay lại</Text>
                </Pressable>
              ),
        tabBarIcon: ({ focused, color, size }) => {
          const [activeIcon, idleIcon] = TAB_ICONS[route.name] || ['ellipse', 'ellipse-outline'];
          return <Ionicons name={focused ? activeIcon : idleIcon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="ChecklistTab"
        component={ChecklistScreen}
        options={{ title: 'Checklist', tabBarLabel: 'Checklist' }}
      />
      <Tab.Screen
        name="SubmissionsTab"
        component={MySubmissionsScreen}
        options={{ title: 'Minh chung', tabBarLabel: 'Minh chung' }}
      />
      <Tab.Screen
        name="QuestionsTab"
        component={QuestionsScreen}
        options={{ title: 'Hoi dap', tabBarLabel: 'Hoi dap' }}
      />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesScreen}
        options={{ title: 'Da luu', tabBarLabel: 'Da luu' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Ca nhan', tabBarLabel: 'Ca nhan' }}
      />
    </Tab.Navigator>
  );
}

function AdminNoticeScreen() {
  const { user, signOut } = useAuth();
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeTitle}>Tai khoan quan tri ({user?.name})</Text>
      <Text style={styles.noticeBody}>
        Vai tro ADMIN thuc hien quan tri va nghiem thu tren Website. Vui long dang nhap bang tai khoan EMPLOYEE tren ung dung di dong.
      </Text>
      <Pressable style={styles.logoutBtn} onPress={signOut}>
        <Text style={styles.logoutText}>Dang xuat</Text>
      </Pressable>
    </View>
  );
}

export function AppNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingView message="Dang khoi tao phien lam viec..." />;
  }

  return (
    <NavigationContainer>
      {!user ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : user.role === 'ADMIN' ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="AdminNotice" component={AdminNoticeScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.surface },
            headerTitleStyle: { fontWeight: '700', color: COLORS.text },
          }}
        >
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TaskDetail"
            component={TaskDetailScreen}
            options={{ title: 'Chi tiet nhiem vu' }}
          />
          <Stack.Screen
            name="SubmissionForm"
            component={SubmissionFormScreen}
            options={{ title: 'Minh chung hoan thanh' }}
          />
          <Stack.Screen
            name="SubmissionDetail"
            component={SubmissionDetailScreen}
            options={{ title: 'Chi tiet minh chung' }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  notice: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: COLORS.bg,
    gap: 14,
  },
  noticeTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  noticeBody: { fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 21 },
  logoutBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  logoutText: { color: '#fff', fontWeight: '700' },
});

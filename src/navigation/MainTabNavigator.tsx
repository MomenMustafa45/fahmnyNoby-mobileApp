import {createBottomTabNavigator, BottomTabBar} from '@react-navigation/bottom-tabs';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useTranslation} from 'react-i18next';
import {View, StyleSheet, Platform} from 'react-native';
import {
  Home,
  Library,
  Search,
  User,
  Users,
} from 'lucide-react-native';
import {HomeScreen} from '../screens/discovery/HomeScreen';
import {SearchScreen} from '../screens/discovery/SearchScreen';
import {SingersScreen} from '../screens/discovery/SingersScreen';
import {ProfileScreen} from '../screens/profile/ProfileScreen';
import {MiniPlayer} from '../components/organisms/MiniPlayer/MiniPlayer';
import {AppTabHeader} from '../components/organisms/AppTabHeader/AppTabHeader';
import {LibraryStackNavigator} from './LibraryStackNavigator';
import {useAppTheme} from '../hooks/useAppTheme';
import {Icon} from '../components/atoms/Icon/Icon';
import type {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabBarWithMiniPlayer(props: BottomTabBarProps) {
  return (
    <View>
      <MiniPlayer />
      <BottomTabBar {...props} />
    </View>
  );
}

export function MainTabNavigator() {
  const {t} = useTranslation();
  const {colors} = useAppTheme();

  return (
    <View style={styles.wrap}>
      <Tab.Navigator
        tabBar={props => <TabBarWithMiniPlayer {...props} />}
        screenOptions={{
          headerShown: true,
          header: props => <AppTabHeader {...props} />,
          headerShadowVisible: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.border,
            height: Platform.OS === 'ios' ? 88 : 64,
            paddingBottom: Platform.OS === 'ios' ? 28 : 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {fontSize: 11, fontWeight: '600'},
        }}>
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: t('tabs.home'),
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <Icon icon={Home} size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchScreen}
          options={{
            title: t('tabs.search'),
            tabBarIcon: ({color, size}) => (
              <Icon icon={Search} size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Singers"
          component={SingersScreen}
          options={{
            title: t('tabs.singers'),
            tabBarIcon: ({color, size}) => (
              <Icon icon={Users} size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Library"
          component={LibraryStackNavigator}
          options={{
            headerShown: false,
            title: t('tabs.library'),
            tabBarIcon: ({color, size}) => (
              <Icon icon={Library} size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            title: t('tabs.profile'),
            tabBarIcon: ({color, size}) => (
              <Icon icon={User} size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
});

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useTranslation} from 'react-i18next';
import {View, StyleSheet} from 'react-native';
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
import {AppTabBar} from '../components/organisms/AppTabBar/AppTabBar';
import {AppTabHeader} from '../components/organisms/AppTabHeader/AppTabHeader';
import {LibraryStackNavigator} from './LibraryStackNavigator';
import {Icon} from '../components/atoms/Icon/Icon';
import type {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabBarWithMiniPlayer(props: BottomTabBarProps) {
  return (
    <View>
      <MiniPlayer />
      <AppTabBar {...props} />
    </View>
  );
}

export function MainTabNavigator() {
  const {t} = useTranslation();

  return (
    <View style={styles.wrap}>
      <Tab.Navigator
        tabBar={props => <TabBarWithMiniPlayer {...props} />}
        screenOptions={{
          headerShown: true,
          header: props => <AppTabHeader {...props} />,
          headerShadowVisible: false,
          tabBarShowLabel: false,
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
            title: t('profile.settingsTitle'),
            headerShown: false,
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

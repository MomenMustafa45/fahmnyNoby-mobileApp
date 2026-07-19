import {Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
import {Bell, ChevronLeft, Plus} from 'lucide-react-native';
import type {CompositeNavigationProp} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useQuery} from '@tanstack/react-query';
import {Avatar} from '../../atoms/Avatar/Avatar';
import {Icon} from '../../atoms/Icon/Icon';
import {Text} from '../../atoms/Text/Text';
import {queryKeys} from '../../../constants/queryKeys';
import {useAppTheme} from '../../../hooks/useAppTheme';
import {usersApi} from '../../../services/usersApi';
import {useAuthStore} from '../../../store/authStore';
import type {MainTabParamList, RootStackParamList} from '../../../navigation/types';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

type Props = {
  navigation: Nav;
  showBack?: boolean;
  onBack?: () => void;
};

export function HomeScreenHeader({navigation, showBack, onBack}: Props) {
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const {colors, spacing, radii, shadows} = useAppTheme();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const user = useAuthStore(s => s.user);

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: usersApi.getMe,
    enabled: isAuthenticated,
  });

  const profile = meQuery.data ?? user;
  const displayName = profile?.name ?? t('common.guest');

  const openNotifications = () => {
    if (isAuthenticated) {
      navigation.navigate('Notifications');
    } else {
      navigation.navigate('Login');
    }
  };

  const openAddSong = () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    navigation.navigate('Library', {screen: 'AddSong'});
  };

  return (
    <View style={[styles.wrap, {backgroundColor: colors.header}]}>
      <View
        style={{
          paddingTop: insets.top + spacing.xs,
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.lg,
        }}>
        <View style={styles.topRow}>
          <View style={styles.leading}>
            {showBack ? (
              <Pressable
                accessibilityRole="button"
                onPress={onBack}
                hitSlop={8}
                style={({pressed}) => [styles.iconBtn, pressed && styles.pressed]}>
                <Icon icon={ChevronLeft} size={26} color={colors.textInverse} />
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={openNotifications}
              hitSlop={8}
              style={({pressed}) => [styles.iconBtn, pressed && styles.pressed]}>
              <Icon icon={Bell} size={24} color={colors.textInverse} />
              <View style={styles.notifDot} />
            </Pressable>
          </View>
          <View style={styles.profileBlock}>
            <View style={styles.greeting}>
              <Text variant="caption" style={{color: colors.textInverse, opacity: 0.9}}>
                {t('home.welcome')}
              </Text>
              <Text
                variant="title"
                numberOfLines={1}
                style={{color: colors.textInverse, fontWeight: '700'}}>
                {displayName}
              </Text>
            </View>
            <Avatar uri={profile?.photoUrl} size={48} borderWidth={2} />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={openAddSong}
          style={({pressed}) => [
            styles.addRow,
            {marginTop: spacing.md},
            pressed && styles.pressed,
          ]}>
          <View
            style={[
              styles.addBtn,
              shadows.md,
              {backgroundColor: colors.primaryDark, borderRadius: radii.full},
            ]}>
            <Icon icon={Plus} size={22} color={colors.textInverse} />
          </View>
          <Text style={{color: colors.textInverse, fontWeight: '600', fontSize: 15}}>
            {t('home.addNewSong')}
          </Text>
        </Pressable>
      </View>
      <View style={[styles.curve, {backgroundColor: colors.background}]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
  curve: {
    height: 28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 4,
  },
  notifDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  profileBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexShrink: 1,
  },
  greeting: {
    alignItems: 'flex-end',
    maxWidth: 180,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'flex-start',
  },
  addBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});

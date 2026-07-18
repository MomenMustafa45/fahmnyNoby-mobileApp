import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';
import {FavoritesScreen} from '../screens/favorites/FavoritesScreen';
import {SubmissionsScreen} from '../screens/submissions/SubmissionsScreen';
import {AddSongScreen} from '../screens/submissions/AddSongScreen';
import {LibraryHomeScreen} from '../screens/library/LibraryHomeScreen';
import {appStackScreenOptions} from './headerOptions';
import type {LibraryStackParamList} from './types';

const Stack = createNativeStackNavigator<LibraryStackParamList>();

export function LibraryStackNavigator() {
  const {t} = useTranslation();
  return (
    <Stack.Navigator screenOptions={appStackScreenOptions('default')}>
      <Stack.Screen
        name="LibraryHome"
        component={LibraryHomeScreen}
        options={{title: t('tabs.library')}}
      />
      <Stack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{title: t('favorites.title')}}
      />
      <Stack.Screen
        name="Submissions"
        component={SubmissionsScreen}
        options={{title: t('submissions.title')}}
      />
      <Stack.Screen
        name="AddSong"
        component={AddSongScreen}
        options={{title: t('submissions.addSong')}}
      />
    </Stack.Navigator>
  );
}

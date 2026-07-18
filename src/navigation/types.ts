import type {NavigatorScreenParams} from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type LibraryStackParamList = {
  LibraryHome: undefined;
  Favorites: undefined;
  Submissions: undefined;
  AddSong: {songId?: string} | undefined;
  SubmissionDetail: {songId: string};
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Singers: undefined;
  Library: NavigatorScreenParams<LibraryStackParamList>;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  SongPlayer: {songId: string};
  SingerProfile: {singerId: string};
  Notifications: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

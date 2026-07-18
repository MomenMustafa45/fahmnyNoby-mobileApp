import {useEffect, useState} from 'react';
import {yupResolver} from '@hookform/resolvers/yup';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {launchImageLibrary} from 'react-native-image-picker';
import {Controller, useFieldArray, useForm} from 'react-hook-form';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {Image, Music} from 'lucide-react-native';
import * as yup from 'yup';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {Button} from '../../components/atoms/Button/Button';
import {Input} from '../../components/atoms/Input/Input';
import {Text} from '../../components/atoms/Text/Text';
import {FormSection} from '../../components/molecules/FormSection/FormSection';
import {ScreenContainer} from '../../components/templates/ScreenContainer/ScreenContainer';
import {MediaPickButton} from '../../components/molecules/MediaPickButton/MediaPickButton';
import {SingerSelectField} from '../../components/molecules/SingerSelectField/SingerSelectField';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {songsApi} from '../../services/songsApi';
import {storageApi} from '../../services/storageApi';
import {buildPresignRequest} from '../../services/storagePresign';
import {useAuthStore} from '../../store/authStore';
import {getApiErrorMessage} from '../../utils/apiError';
import type {LibraryStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<LibraryStackParamList, 'AddSong'>;

type LocalFile = {
  uri: string;
  name: string;
  type: string;
};

const lineSchema = yup.object({
  order: yup.number().required(),
  arabicTranslation: yup.string().min(1).required(),
  arabicPronunciation: yup.string().min(1).required(),
});

const formSchema = yup.object({
  title: yup.string().min(1).required(),
  singerId: yup.string().min(1).required(),
  lines: yup.array().of(lineSchema).min(1).required(),
});

type FormValues = yup.InferType<typeof formSchema>;

type UploadPhase = 'idle' | 'audio' | 'cover' | 'submit';

export function AddSongScreen({route, navigation}: Props) {
  const {t} = useTranslation();
  const {colors, spacing} = useAppTheme();
  const restricted = useAuthStore(s => s.isRestrictedFromSubmitting);
  const queryClient = useQueryClient();
  const editId = route.params?.songId;
  const [uploadPhase, setUploadPhase] = useState<UploadPhase>('idle');
  const [audioFile, setAudioFile] = useState<LocalFile | null>(null);
  const [coverFile, setCoverFile] = useState<LocalFile | null>(null);

  const existingSongQuery = useQuery({
    queryKey: queryKeys.song(editId ?? ''),
    queryFn: () => songsApi.getById(editId!),
    enabled: Boolean(editId),
  });

  const {control, handleSubmit, formState, reset} = useForm<FormValues>({
    resolver: yupResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      singerId: '',
      lines: [{order: 1, arabicTranslation: '', arabicPronunciation: ''}],
    },
  });

  const {fields, append, remove} = useFieldArray({control, name: 'lines'});

  useEffect(() => {
    const s = existingSongQuery.data;
    if (!s) {
      return;
    }
    reset({
      title: s.title,
      singerId: s.singerId,
      lines: s.lines.map(l => ({
        order: l.order,
        arabicTranslation: l.arabicTranslation,
        arabicPronunciation: l.arabicPronunciation,
      })),
    });
  }, [existingSongQuery.data, reset]);

  const submitMutation = useMutation({
    mutationFn: async (values: FormValues & {audioUrl: string; coverImageUrl?: string}) => {
      if (editId) {
        return songsApi.update(editId, values);
      }
      return songsApi.create(values);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({queryKey: ['submissions']});
      Toast.show({type: 'success', text1: t('submissions.submit')});
      navigation.goBack();
    },
    onError: error => {
      setUploadPhase('idle');
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      });
    },
  });

  if (restricted) {
    return (
      <View
        style={[
          styles.restricted,
          {backgroundColor: colors.background, padding: spacing.lg},
        ]}>
        <Text>{t('submissions.restricted')}</Text>
      </View>
    );
  }

  const existing = existingSongQuery.data;
  const hasAudio =
    Boolean(audioFile) || Boolean(editId && existing?.audioUrl);

  const canSubmit =
    formState.isValid && hasAudio && uploadPhase === 'idle' && !submitMutation.isPending;

  const uploadFile = async (
    uri: string,
    filename: string,
    contentType: string,
    folder: 'audio' | 'images',
  ) => {
    const presign = await storageApi.presign(
      buildPresignRequest(filename, contentType, folder),
    );
    await storageApi.uploadToPresignedUrl(presign.uploadUrl, uri, contentType);
    return presign.publicUrl;
  };

  const pickAudioFile = async () => {
    try {
      const [audioPick] = await pick({type: types.audio});
      setAudioFile({
        uri: audioPick.uri,
        name: audioPick.name ?? 'audio.mp3',
        type: audioPick.type ?? 'audio/mpeg',
      });
    } catch (error) {
      if (
        isErrorWithCode(error) &&
        error.code === errorCodes.OPERATION_CANCELED
      ) {
        return;
      }
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      });
    }
  };

  const pickCoverFile = async () => {
    const cover = await launchImageLibrary({mediaType: 'photo', selectionLimit: 1});
    const asset = cover.assets?.[0];
    if (!asset?.uri) {
      return;
    }
    setCoverFile({
      uri: asset.uri,
      name: asset.fileName ?? 'cover.jpg',
      type: asset.type ?? 'image/jpeg',
    });
  };

  const onSubmit = async (values: FormValues) => {
    try {
      let audioUrl = editId ? existing?.audioUrl : undefined;
      if (audioFile) {
        setUploadPhase('audio');
        audioUrl = await uploadFile(
          audioFile.uri,
          audioFile.name,
          audioFile.type,
          'audio',
        );
      }
      if (!audioUrl) {
        Toast.show({type: 'error', text1: t('submissions.audioRequired')});
        setUploadPhase('idle');
        return;
      }

      let coverImageUrl: string | null | undefined = editId
        ? existing?.coverImageUrl
        : undefined;
      if (coverFile) {
        setUploadPhase('cover');
        coverImageUrl = await uploadFile(
          coverFile.uri,
          coverFile.name,
          coverFile.type,
          'images',
        );
      }

      setUploadPhase('submit');
      submitMutation.mutate({
        ...values,
        lines: values.lines.map((line, index) => ({...line, order: index + 1})),
        audioUrl,
        coverImageUrl: coverImageUrl ?? undefined,
      });
    } catch (error) {
      setUploadPhase('idle');
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      });
    }
  };

  const uploading = uploadPhase !== 'idle';

  const audioLabel =
    audioFile?.name ??
    (editId && existing?.audioUrl && !audioFile
      ? t('submissions.existingAudio')
      : undefined);

  const coverLabel = coverFile?.name;

  return (
    <ScreenContainer scroll keyboardShouldPersistTaps="handled">
      {uploading ? (
        <View
          style={[
            styles.progress,
            {backgroundColor: colors.surfaceMuted, marginBottom: spacing.md},
          ]}>
          <ActivityIndicator color={colors.primary} />
          <Text variant="label">
            {uploadPhase === 'audio'
              ? t('submissions.uploadingAudio')
              : uploadPhase === 'cover'
                ? t('submissions.uploadingCover')
                : t('submissions.submitting')}
          </Text>
        </View>
      ) : null}

      <FormSection title={t('submissions.sectionInfo')}>
        <Controller
          control={control}
          name="title"
          render={({field: {onChange, value}}) => (
            <Input
              label={t('submissions.titleField')}
              value={value}
              onChangeText={onChange}
              error={formState.errors.title?.message}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('submissions.sectionSinger')}>
        <Controller
          control={control}
          name="singerId"
          render={({field: {onChange, value}}) => (
            <SingerSelectField
              value={value}
              onChange={onChange}
              initialLabel={existing?.singerName}
              error={formState.errors.singerId?.message}
            />
          )}
        />
      </FormSection>

      <FormSection title={t('submissions.sectionMedia')}>
        <MediaPickButton
          icon={Music}
          title={t('submissions.audio')}
          subtitle={t('submissions.pickAudio')}
          selectedLabel={audioLabel}
          required
          onPress={() => void pickAudioFile()}
        />
        <MediaPickButton
          icon={Image}
          title={t('submissions.cover')}
          subtitle={t('submissions.pickCover')}
          selectedLabel={coverLabel}
          onPress={() => void pickCoverFile()}
        />
        {!hasAudio ? (
          <Text variant="caption" style={{color: colors.error}}>
            {t('submissions.audioRequired')}
          </Text>
        ) : null}
      </FormSection>

      <FormSection
        title={t('submissions.sectionLines')}
        subtitle={t('submissions.lines')}>
        {fields.map((field, index) => (
          <View key={field.id} style={styles.lineBlock}>
            <Controller
              control={control}
              name={`lines.${index}.arabicTranslation`}
              render={({field: {onChange, value}}) => (
                <Input
                  label={t('submissions.translation')}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Controller
              control={control}
              name={`lines.${index}.arabicPronunciation`}
              render={({field: {onChange, value}}) => (
                <Input
                  label={t('submissions.pronunciation')}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            {fields.length > 1 ? (
              <Button title="−" variant="ghost" onPress={() => remove(index)} />
            ) : null}
          </View>
        ))}
        <Button
          title={t('submissions.addLine')}
          variant="secondary"
          onPress={() =>
            append({
              order: fields.length + 1,
              arabicTranslation: '',
              arabicPronunciation: '',
            })
          }
        />
      </FormSection>

      <Button
        title={t('submissions.submit')}
        loading={submitMutation.isPending}
        disabled={!canSubmit}
        onPress={handleSubmit(v => void onSubmit(v))}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  restricted: {
    flex: 1,
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
  },
  lineBlock: {
    marginBottom: 8,
  },
});

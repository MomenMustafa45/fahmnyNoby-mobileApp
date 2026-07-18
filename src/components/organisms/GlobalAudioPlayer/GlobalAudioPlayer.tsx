import {useEffect, useRef} from 'react';
import {StyleSheet} from 'react-native';
import Video, {type OnLoadData, type OnProgressData, type VideoRef} from 'react-native-video';
import {usePlayerStore} from '../../../store/playerStore';

export function GlobalAudioPlayer() {
  const audioUrl = usePlayerStore(s => s.audioUrl);
  const status = usePlayerStore(s => s.status);
  const pendingSeek = usePlayerStore(s => s.pendingSeek);
  const setStatus = usePlayerStore(s => s.setStatus);
  const setPosition = usePlayerStore(s => s.setPosition);
  const setDuration = usePlayerStore(s => s.setDuration);
  const clearPendingSeek = usePlayerStore(s => s.clearPendingSeek);
  const videoRef = useRef<VideoRef>(null);

  const paused = status !== 'playing';

  useEffect(() => {
    if (pendingSeek == null) {
      return;
    }
    videoRef.current?.seek(pendingSeek);
    clearPendingSeek();
  }, [pendingSeek, clearPendingSeek]);

  if (!audioUrl) {
    return null;
  }

  const onLoad = (data: OnLoadData) => {
    setDuration(data.duration);
    const current = usePlayerStore.getState().status;
    setStatus(current === 'paused' ? 'paused' : 'playing');
  };

  const onProgress = (data: OnProgressData) => {
    setPosition(data.currentTime);
  };

  return (
    <Video
      key={audioUrl}
      ref={videoRef}
      source={{uri: audioUrl}}
      style={styles.hidden}
      paused={paused}
      playInBackground
      playWhenInactive
      ignoreSilentSwitch="ignore"
      progressUpdateInterval={500}
      onLoadStart={() => setStatus('loading')}
      onLoad={onLoad}
      onProgress={onProgress}
      onBuffer={({isBuffering}) => {
        if (isBuffering) {
          setStatus('buffering');
        } else if (!paused) {
          setStatus('playing');
        }
      }}
      onEnd={() => setStatus('paused')}
      onError={() => setStatus('idle')}
    />
  );
}

const styles = StyleSheet.create({
  hidden: {
    width: 0,
    height: 0,
    opacity: 0,
  },
});

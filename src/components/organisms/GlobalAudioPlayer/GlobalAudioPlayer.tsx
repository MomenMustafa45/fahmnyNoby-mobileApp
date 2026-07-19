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
  const loadedUrlRef = useRef<string | null>(null);

  const paused = status !== 'playing' && status !== 'buffering';

  useEffect(() => {
    if (pendingSeek == null || !videoRef.current) {
      return;
    }
    if (loadedUrlRef.current !== audioUrl) {
      return;
    }
    videoRef.current.seek(pendingSeek);
    clearPendingSeek();
  }, [pendingSeek, audioUrl, clearPendingSeek]);

  if (!audioUrl) {
    loadedUrlRef.current = null;
    return null;
  }

  const applyPendingSeekAfterLoad = () => {
    const seek = usePlayerStore.getState().pendingSeek;
    if (seek != null && videoRef.current) {
      videoRef.current.seek(seek);
      clearPendingSeek();
    }
  };

  const onLoad = (data: OnLoadData) => {
    loadedUrlRef.current = audioUrl;
    setDuration(data.duration);
    applyPendingSeekAfterLoad();
    const current = usePlayerStore.getState().status;
    if (current === 'loading' || current === 'idle') {
      setStatus('playing');
    }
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
      progressUpdateInterval={250}
      onLoadStart={() => {
        loadedUrlRef.current = null;
        setStatus('loading');
      }}
      onLoad={onLoad}
      onProgress={onProgress}
      onBuffer={({isBuffering}) => {
        if (isBuffering) {
          setStatus('buffering');
        } else if (!paused) {
          setStatus('playing');
        }
      }}
      onEnd={() => {
        setStatus('paused');
        setPosition(usePlayerStore.getState().duration);
      }}
      onError={() => {
        loadedUrlRef.current = null;
        setStatus('idle');
      }}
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

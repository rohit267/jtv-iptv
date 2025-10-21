import React, { useEffect, useRef, useState } from "react";
import {
  AppState,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Orientation from "react-native-orientation-fixed";
import type {
  OnAudioTracksData,
  OnTextTracksData,
  SelectedTrack,
} from "react-native-video";
import Video, { SelectedTrackType } from "react-native-video";

interface AudioTrack {
  index: number;
  title?: string;
  language?: string;
  type?: string;
  selected?: boolean;
}

interface TextTrack {
  index: number;
  title?: string;
  language?: string;
  type?: any;
  selected?: boolean;
}

interface VideoPlayerComponentProps {
  channel: {
    playUrl: string;
    logo?: string;
    image?: string;
    channel_name?: string;
  };
  navigation?: any;
  isFullscreen?: boolean;
  style?: any;
  onFullscreen?: (channel: any) => void;
  onExitFullscreen?: (channel: any) => void;
}

export const VideoPlayerComponent: React.FC<VideoPlayerComponentProps> = ({
  channel,
  navigation,
  isFullscreen = false,
  style,
  onFullscreen,
  onExitFullscreen,
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const [videoKey, setVideoKey] = useState(0);
  const [shouldStopRetrying, setShouldStopRetrying] = useState(false);
  const retryTimeoutRef = useRef<any>(null);
  const errorTimestampsRef = useRef<number[]>([]);

  // Track management state
  const [selectedAudioTrack, setSelectedAudioTrack] = useState<
    SelectedTrack | undefined
  >();
  const [selectedTextTrack, setSelectedTextTrack] = useState<
    SelectedTrack | undefined
  >();
  const [isPlaying, setIsPlaying] = useState(true);
  const [availableAudioTracks, setAvailableAudioTracks] = useState<
    AudioTrack[]
  >([]);
  const [availableTextTracks, setAvailableTextTracks] = useState<TextTrack[]>(
    [],
  );
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [selectorType, setSelectorType] = useState<"audio" | "subtitle">(
    "audio",
  );
  const videoRef = useRef<any>(null);

  const MAX_FAILURES_IN_WINDOW = 3;
  const TIME_WINDOW_MS = 10000; // 10 seconds

  const handleVideoError = (error: any) => {
    if (shouldStopRetrying) {
      return;
    }

    const now = Date.now();

    // Add current error timestamp
    errorTimestampsRef.current.push(now);

    // Remove timestamps older than 10 seconds
    errorTimestampsRef.current = errorTimestampsRef.current.filter(
      timestamp => now - timestamp <= TIME_WINDOW_MS,
    );

    // Check if we have too many failures in the time window
    if (errorTimestampsRef.current.length >= MAX_FAILURES_IN_WINDOW) {
      console.log(
        `Too many failures (${errorTimestampsRef.current.length}) in the last 10 seconds. Stopping retries.`,
      );
      setShouldStopRetrying(true);
      return;
    }

    console.log(
      `Retrying video player... Attempt ${retryCount + 1} (${
        errorTimestampsRef.current.length
      }/${MAX_FAILURES_IN_WINDOW} failures in last 10s)`,
    );

    // Clear any existing timeout
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }

    // Retry after 500ms
    retryTimeoutRef.current = setTimeout(() => {
      setRetryCount(prev => prev + 1);
      setVideoKey(prev => prev + 1); // Force component remount
    }, 500);
  };

  // Handle audio tracks callback
  const handleAudioTracks = (data: OnAudioTracksData) => {
    const tracks: AudioTrack[] = data.audioTracks.map((track, index) => ({
      index,
      title: track.title,
      language: track.language,
      type: track.type,
      selected: track.selected,
    }));

    setAvailableAudioTracks(tracks);

    // Set initial selected track
    const selected = tracks.find(track => track.selected);
    if (selected && !selectedAudioTrack) {
      setSelectedAudioTrack({
        type: SelectedTrackType.INDEX,
        value: selected.index,
      });
    }
  };

  // Handle text tracks callback
  const handleTextTracks = (data: OnTextTracksData) => {
    const tracks: TextTrack[] = data.textTracks.map((track, index) => ({
      index,
      title: track.title,
      language: track.language,
      type: track.type as any,
      selected: track.selected,
    }));

    setAvailableTextTracks(tracks);

    // Set initial selected track
    const selected = tracks.find(track => track.selected);
    if (selected && !selectedTextTrack) {
      setSelectedTextTrack({
        type: SelectedTrackType.INDEX,
        value: selected.index,
      });
    }
  };

  // Handle audio track selection
  const selectAudioTrack = (trackIndex: number) => {
    setSelectedAudioTrack({
      type: SelectedTrackType.INDEX,
      value: trackIndex,
    });
    setShowLanguageSelector(false);
  };

  // Handle subtitle track selection
  const selectSubtitleTrack = (trackIndex: number) => {
    setSelectedTextTrack({
      type: SelectedTrackType.INDEX,
      value: trackIndex,
    });
    setShowLanguageSelector(false);
  };

  // Disable subtitles
  const disableSubtitles = () => {
    setSelectedTextTrack({
      type: SelectedTrackType.DISABLED,
      value: undefined,
    });
    setShowLanguageSelector(false);
  };

  // Open language selector
  const openLanguageSelector = (type: "audio" | "subtitle") => {
    setSelectorType(type);
    setShowLanguageSelector(true);
  };

  // Render track item
  const renderTrackItem = ({ item }: { item: AudioTrack | TextTrack }) => {
    const isSelected =
      selectorType === "audio"
        ? selectedAudioTrack?.value === item.index
        : selectedTextTrack?.value === item.index;

    return (
      <TouchableOpacity
        style={[styles.trackItem, isSelected && styles.selectedTrackItem]}
        onPress={() => {
          if (selectorType === "audio") {
            selectAudioTrack(item.index);
          } else {
            selectSubtitleTrack(item.index);
          }
        }}
      >
        <Text
          style={[styles.trackText, isSelected && styles.selectedTrackText]}
        >
          {item.title || item.language || `Track ${item.index + 1}`}
        </Text>
        {item.language && (
          <Text style={styles.trackLanguage}>
            {item.language.toUpperCase()}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    if (isFullscreen) {
      Orientation.lockToLandscape();
    }
    // Don't handle cleanup here - let PlayerScreen handle orientation restoration
  }, [isFullscreen]);

  // Cleanup timeouts on unmount and stop video immediately
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      // Immediately stop video when component unmounts
      setIsPlaying(false);
      // Force video to stop by clearing the source
      if (videoRef.current) {
        videoRef.current.setNativeProps({ paused: true });
      }
    };
  }, []);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === "background" || nextAppState === "inactive") {
        // App is going to background or becoming inactive - stop video immediately
        setIsPlaying(false);
        // Force stop the video by setting native props
        if (videoRef.current) {
          videoRef.current.setNativeProps({ paused: true });
        }
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      subscription?.remove();
    };
  }, []);

  // Handle screen focus/blur - pause video when screen loses focus
  useEffect(() => {
    if (!navigation) return;

    const unsubscribeBlur = navigation.addListener("blur", () => {
      setIsPlaying(false);
    });

    const unsubscribeFocus = navigation.addListener("focus", () => {
      // Don't auto-resume, let user decide when to play
    });

    return () => {
      unsubscribeBlur();
      unsubscribeFocus();
    };
  }, [navigation]);

  // Reset retry count, error tracking, and track state when channel changes
  useEffect(() => {
    setRetryCount(0);
    setShouldStopRetrying(false);
    errorTimestampsRef.current = [];
    setVideoKey(prev => prev + 1);

    // Reset track state
    setSelectedAudioTrack(undefined);
    setSelectedTextTrack(undefined);
    setAvailableAudioTracks([]);
    setAvailableTextTracks([]);
    setShowLanguageSelector(false);
    setIsPlaying(true);
  }, [channel.playUrl]);

  return (
    <View
      style={
        style ||
        (isFullscreen ? styles.fullscreenPlayer : styles.embeddedPlayer)
      }
    >
      <Video
        ref={videoRef}
        key={videoKey} // Force remount on retry
        source={{ uri: channel.playUrl }}
        style={styles.videoPlayer}
        controls={true} // Use default controls with custom overlay
        paused={!isPlaying}
        muted={false}
        resizeMode={"contain"}
        poster={channel.logo || channel.image}
        onError={handleVideoError}
        onAudioTracks={handleAudioTracks}
        onTextTracks={handleTextTracks}
        selectedAudioTrack={selectedAudioTrack}
        selectedTextTrack={selectedTextTrack}
        onLoad={(data: any) => {
          console.log("Video loaded:", data);
        }}
        onProgress={(data: any) => {
          // Progress tracking handled by default controls
        }}
        onPlaybackStateChanged={(data: any) => {
          setIsPlaying(!data.isBuffering && data.isPlaying);
        }}
      />

      {/* Language selector buttons overlay */}
      {(availableAudioTracks.length > 1 || availableTextTracks.length > 0) && (
        <View style={styles.languageControlsOverlay}>
          {availableAudioTracks.length > 1 && (
            <TouchableOpacity
              style={styles.languageButton}
              onPress={() => openLanguageSelector("audio")}
            >
              <Text style={styles.languageButtonText}>Audio</Text>
            </TouchableOpacity>
          )}
          {availableTextTracks.length > 0 && (
            <TouchableOpacity
              style={styles.languageButton}
              onPress={() => openLanguageSelector("subtitle")}
            >
              <Text style={styles.languageButtonText}>CC</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Language selector modal */}
      <Modal
        visible={showLanguageSelector}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLanguageSelector(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLanguageSelector(false)}
        >
          <View style={styles.languageSelectorContainer}>
            <View style={styles.languageSelectorHeader}>
              <Text style={styles.languageSelectorTitle}>
                {selectorType === "audio" ? "Audio Language" : "Subtitles"}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowLanguageSelector(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={
                selectorType === "audio"
                  ? availableAudioTracks
                  : availableTextTracks
              }
              keyExtractor={item => `${selectorType}-${item.index}`}
              renderItem={renderTrackItem}
              style={styles.tracksList}
            />

            {selectorType === "subtitle" && (
              <TouchableOpacity
                style={[styles.trackItem, styles.disableButton]}
                onPress={disableSubtitles}
              >
                <Text style={styles.trackText}>Disable Subtitles</Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  fullscreenPlayer: {
    flex: 1,
    backgroundColor: "black",
  },
  embeddedPlayer: {
    height: 200,
    backgroundColor: "black",
  },
  videoPlayer: {
    flex: 1,
  },
  languageControlsOverlay: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    gap: 8,
  },
  languageButton: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  languageButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  languageSelectorContainer: {
    backgroundColor: "#1a1a1a",
    borderRadius: 8,
    width: "80%",
    maxWidth: 400,
    maxHeight: "70%",
    borderWidth: 1,
    borderColor: "#333",
  },
  languageSelectorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  languageSelectorTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  closeButton: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 15,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  closeButtonText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  tracksList: {
    maxHeight: 300,
  },
  trackItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  selectedTrackItem: {
    backgroundColor: "#007AFF",
  },
  trackText: {
    color: "white",
    fontSize: 16,
    flex: 1,
  },
  selectedTrackText: {
    fontWeight: "600",
  },
  trackLanguage: {
    color: "#999",
    fontSize: 12,
    marginLeft: 8,
  },
  disableButton: {
    backgroundColor: "#ff3b30",
    margin: 16,
    borderRadius: 4,
  },
});

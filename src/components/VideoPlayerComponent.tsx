import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  Modal,
  ScrollView,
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
import { isMobileDevice } from "../utils/deviceUtils";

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

// Custom fullscreen button component
const CustomFullscreenButton: React.FC<{
  onPress: () => void;
  isFullscreen: boolean;
}> = ({ onPress, isFullscreen }) => {
  // Don't show fullscreen button in fullscreen mode unless it's mobile
  if (isFullscreen && !isMobileDevice()) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        position: "absolute",
        top: 5,
        right: 5,
        backgroundColor: "rgba(0,0,0,0.7)",
        paddingHorizontal: 6,
        paddingVertical: 4,
        borderRadius: 3,
        zIndex: 1001,
      }}
      activeOpacity={0.7}
    >
      <Text style={{ color: "#fff", fontSize: 12 }}>
        {isFullscreen ? "⊡" : "⛶"}
      </Text>
    </TouchableOpacity>
  );
};

// Language selector button component
const LanguageSelectorButton: React.FC<{
  onPress: () => void;
  hasMultipleTracks: boolean;
}> = ({ onPress, hasMultipleTracks }) => {
  if (!hasMultipleTracks) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        position: "absolute",
        bottom: 20,
        left: 20,
        backgroundColor: "rgba(0,0,0,0.7)",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        zIndex: 1001,
        minWidth: 40,
        alignItems: "center",
        justifyContent: "center",
      }}
      activeOpacity={0.7}
    >
      <Text style={{ color: "#fff", fontSize: 14, textAlign: "center" }}>
        ⚙
      </Text>
    </TouchableOpacity>
  );
};

// Language selector modal component
const LanguageSelectorModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  audioTracks: AudioTrack[];
  textTracks: TextTrack[];
  onSelectAudioTrack: (track: AudioTrack) => void;
  onSelectTextTrack: (track: TextTrack | null) => void;
  selectedAudioTrack?: AudioTrack;
  selectedTextTrack?: TextTrack | null;
}> = ({
  visible,
  onClose,
  audioTracks,
  textTracks,
  onSelectAudioTrack,
  onSelectTextTrack,
  selectedAudioTrack,
  selectedTextTrack,
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <View style={modalStyles.container}>
          <View style={modalStyles.header}>
            <Text style={modalStyles.title}>Language & Subtitles</Text>
            <TouchableOpacity onPress={onClose} style={modalStyles.closeButton}>
              <Text style={modalStyles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={modalStyles.content}>
            {/* Audio Tracks Section */}
            {audioTracks.length > 0 && (
              <View style={modalStyles.section}>
                <Text style={modalStyles.sectionTitle}>Audio Language</Text>
                {audioTracks.map(track => (
                  <TouchableOpacity
                    key={`audio-${track.index}`}
                    style={[
                      modalStyles.trackItem,
                      selectedAudioTrack?.index === track.index &&
                        modalStyles.selectedTrack,
                    ]}
                    onPress={() => onSelectAudioTrack(track)}
                  >
                    <Text
                      style={[
                        modalStyles.trackText,
                        selectedAudioTrack?.index === track.index &&
                          modalStyles.selectedTrackText,
                      ]}
                    >
                      {track.title ||
                        track.language ||
                        `Track ${track.index + 1}`}
                    </Text>
                    {selectedAudioTrack?.index === track.index && (
                      <Text style={modalStyles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Subtitle Tracks Section */}
            <View style={modalStyles.section}>
              <Text style={modalStyles.sectionTitle}>Subtitles</Text>
              <TouchableOpacity
                style={[
                  modalStyles.trackItem,
                  !selectedTextTrack && modalStyles.selectedTrack,
                ]}
                onPress={() => onSelectTextTrack(null)}
              >
                <Text
                  style={[
                    modalStyles.trackText,
                    !selectedTextTrack && modalStyles.selectedTrackText,
                  ]}
                >
                  Off
                </Text>
                {!selectedTextTrack && (
                  <Text style={modalStyles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
              {textTracks.map(track => (
                <TouchableOpacity
                  key={`text-${track.index}`}
                  style={[
                    modalStyles.trackItem,
                    selectedTextTrack?.index === track.index &&
                      modalStyles.selectedTrack,
                  ]}
                  onPress={() => onSelectTextTrack(track)}
                >
                  <Text
                    style={[
                      modalStyles.trackText,
                      selectedTextTrack?.index === track.index &&
                        modalStyles.selectedTrackText,
                    ]}
                  >
                    {track.title ||
                      track.language ||
                      `Subtitle ${track.index + 1}`}
                  </Text>
                  {selectedTextTrack?.index === track.index && (
                    <Text style={modalStyles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export const VideoPlayerComponent: React.FC<VideoPlayerComponentProps> = ({
  channel,
  navigation,
  isFullscreen = false,
  style,
  onFullscreen,
  onExitFullscreen,
}) => {
  const initialOrientation = useRef(Orientation.getInitialOrientation());
  const [retryCount, setRetryCount] = useState(0);
  const [videoKey, setVideoKey] = useState(0);
  const [shouldStopRetrying, setShouldStopRetrying] = useState(false);
  const retryTimeoutRef = useRef<any>(null);
  const errorTimestampsRef = useRef<number[]>([]);

  // Track management state
  const [audioTracks, setAudioTracks] = useState<AudioTrack[]>([]);
  const [textTracks, setTextTracks] = useState<TextTrack[]>([]);
  const [selectedAudioTrack, setSelectedAudioTrack] = useState<
    SelectedTrack | undefined
  >();
  const [selectedTextTrack, setSelectedTextTrack] = useState<
    SelectedTrack | undefined
  >();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<any>(null);
  const videoRef = useRef<any>(null);
  const [currentTime, setCurrentTime] = useState(0);

  // Debug: Log when showControls changes
  useEffect(() => {
    console.log("showControls state changed to:", showControls);
  }, [showControls]);

  const MAX_FAILURES_IN_WINDOW = 3;
  const TIME_WINDOW_MS = 10000; // 10 seconds

  const handleVideoError = (error: any) => {
    console.log("Video error occurred:", error);

    if (shouldStopRetrying) {
      console.log("Retry stopped due to too many recent failures");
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
    console.log("Audio tracks available:", data.audioTracks);
    const tracks: AudioTrack[] = data.audioTracks.map((track, index) => ({
      index,
      title: track.title,
      language: track.language,
      type: track.type,
      selected: track.selected,
    }));
    setAudioTracks(tracks);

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
    console.log("Text tracks available:", data.textTracks);
    const tracks: TextTrack[] = data.textTracks.map((track, index) => ({
      index,
      title: track.title,
      language: track.language,
      type: track.type as any,
      selected: track.selected,
    }));
    setTextTracks(tracks);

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
  const handleSelectAudioTrack = (track: AudioTrack) => {
    console.log("Selecting audio track:", track);
    setSelectedAudioTrack({
      type: SelectedTrackType.INDEX,
      value: track.index,
    });
    setShowLanguageSelector(false);
  };

  // Handle text track selection
  const handleSelectTextTrack = (track: TextTrack | null) => {
    console.log("Selecting text track:", track);
    if (track) {
      setSelectedTextTrack({
        type: SelectedTrackType.INDEX,
        value: track.index,
      });
    } else {
      setSelectedTextTrack({ type: SelectedTrackType.DISABLED });
    }
    setShowLanguageSelector(false);
  };

  // Handle controls visibility
  const showControlsTemporarily = useCallback(() => {
    console.log("showControlsTemporarily called");

    // Always set controls to visible first
    setShowControls(true);

    // Clear any existing timeout
    if (controlsTimeoutRef.current) {
      console.log("Clearing existing timeout");
      clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = null;
    }

    // Set new timeout to hide controls
    console.log("Setting new timeout to hide controls in 3 seconds");
    controlsTimeoutRef.current = setTimeout(() => {
      console.log("Timeout fired - hiding controls");
      setShowControls(false);
      controlsTimeoutRef.current = null;
    }, 3000);
  }, []);

  const handleVideoPress = () => {
    console.log("🎬 VIDEO TAPPED! Current showControls:", showControls);
    console.log("🎬 Touch event received successfully!");
    // Always show controls and reset timer when video is tapped
    showControlsTemporarily();
  };

  const handlePlayPausePress = () => {
    setIsPlaying(!isPlaying);
    showControlsTemporarily();
  };

  const handleSeekBackward = () => {
    if (videoRef.current) {
      const newTime = Math.max(0, currentTime - 10);
      videoRef.current.seek(newTime);
      console.log(`Seeking backward to ${newTime}s`);
    }
    showControlsTemporarily();
  };

  const handleSeekForward = () => {
    if (videoRef.current) {
      const newTime = currentTime + 10;
      videoRef.current.seek(newTime);
      console.log(`Seeking forward to ${newTime}s`);
    }
    showControlsTemporarily();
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
      console.log("VideoPlayerComponent unmounting - stopping video");
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      // Immediately stop video when component unmounts
      setIsPlaying(false);
      // Force video to stop by clearing the source
      if (videoRef.current) {
        try {
          videoRef.current.setNativeProps({ paused: true });
        } catch (error) {
          console.log("Error stopping video on unmount:", error);
        }
      }
    };
  }, []);

  // Show controls initially when component mounts
  useEffect(() => {
    console.log("Component mounted, showing controls initially");
    showControlsTemporarily();
  }, []);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      console.log("VideoPlayer: App state changed to:", nextAppState);
      if (nextAppState === "background" || nextAppState === "inactive") {
        // App is going to background or becoming inactive - stop video immediately
        console.log(
          "VideoPlayer: Stopping video due to app going to background",
        );
        setIsPlaying(false);
        // Force stop the video by setting native props
        if (videoRef.current) {
          try {
            videoRef.current.setNativeProps({ paused: true });
          } catch (error) {
            console.log("Error forcing video pause:", error);
          }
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
      console.log(
        "Screen lost focus - pausing video and preparing for cleanup",
      );
      setIsPlaying(false);
    });

    const unsubscribeFocus = navigation.addListener("focus", () => {
      console.log("Screen gained focus - you can resume video manually");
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
    setAudioTracks([]);
    setTextTracks([]);
    setSelectedAudioTrack(undefined);
    setSelectedTextTrack(undefined);
    setShowLanguageSelector(false);
    setIsPlaying(true);

    // Show controls initially
    console.log("Channel changed, showing controls");
    showControlsTemporarily();
  }, [channel.playUrl, showControlsTemporarily]);

  const handleFullscreenPress = () => {
    console.log("Custom fullscreen button pressed");
    if (isFullscreen) {
      // Exiting fullscreen mode
      if (onExitFullscreen) {
        onExitFullscreen(channel);
      } else if (navigation) {
        // Simply go back to the previous screen
        navigation.goBack();
      }
    } else if (onFullscreen) {
      // Entering fullscreen mode
      onFullscreen(channel);
    }
  };

  const hasMultipleTracks = audioTracks.length > 1 || textTracks.length > 0;

  return (
    <View
      style={
        style ||
        (isFullscreen ? styles.fullscreenPlayer : styles.embeddedPlayer)
      }
    >
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          key={videoKey} // Force remount on retry
          source={{ uri: channel.playUrl }}
          style={styles.videoPlayer}
          paused={!isPlaying}
          muted={false}
          resizeMode={isFullscreen ? "contain" : "cover"}
          poster={channel.logo || channel.image}
          onError={handleVideoError}
          onAudioTracks={handleAudioTracks}
          onTextTracks={handleTextTracks}
          selectedAudioTrack={selectedAudioTrack}
          selectedTextTrack={selectedTextTrack}
          onLoad={data => {
            console.log("Video loaded:", data);
            console.log("Video loaded, showing controls");
            showControlsTemporarily();
          }}
          onProgress={data => {
            setCurrentTime(data.currentTime);
          }}
        />

        {/* Touch overlay - positioned above video */}
        <TouchableOpacity
          activeOpacity={0}
          onPress={handleVideoPress}
          style={styles.touchOverlay}
        />
      </View>
      {/* Custom Controls Overlay */}
      {showControls && (
        <View style={[styles.controlsOverlay, { zIndex: 1000 }]}>
          {/* Center Screen Controls */}
          <View style={styles.centerControls}>
            {/* Seek Backward 10s */}
            <TouchableOpacity
              onPress={handleSeekBackward}
              style={styles.seekButton}
            >
              <Text style={styles.seekText}>◀◀</Text>
            </TouchableOpacity>

            {/* Play/Pause Button */}
            <TouchableOpacity
              onPress={handlePlayPausePress}
              style={styles.centerPlayPauseButton}
            >
              <Text style={styles.centerPlayPauseText}>
                {isPlaying ? "⏸" : "▶"}
              </Text>
            </TouchableOpacity>

            {/* Seek Forward 10s */}
            <TouchableOpacity
              onPress={handleSeekForward}
              style={styles.seekButton}
            >
              <Text style={styles.seekText}>▶▶</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom Control Bar */}
          <View style={styles.bottomControlBar}>
            {/* Channel Name */}
            <View style={styles.channelNameContainer}>
              <Text style={styles.channelNameText} numberOfLines={1}>
                {channel.channel_name || "Unknown Channel"}
              </Text>
            </View>

            {/* Settings Button */}
            {hasMultipleTracks && (
              <TouchableOpacity
                onPress={() => setShowLanguageSelector(true)}
                style={styles.settingsButton}
              >
                <Text style={styles.settingsText}>⚙</Text>
              </TouchableOpacity>
            )}

            {/* Fullscreen Button */}
            {(!isFullscreen || isMobileDevice()) && (
              <TouchableOpacity
                onPress={handleFullscreenPress}
                style={styles.fullscreenButton}
              >
                <Text style={styles.fullscreenText}>
                  {isFullscreen ? "⊡" : "⛶"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
      {/* Language Selector Modal */}
      <LanguageSelectorModal
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
        audioTracks={audioTracks}
        textTracks={textTracks}
        onSelectAudioTrack={handleSelectAudioTrack}
        onSelectTextTrack={handleSelectTextTrack}
        selectedAudioTrack={audioTracks.find(
          t => selectedAudioTrack?.value === t.index,
        )}
        selectedTextTrack={
          selectedTextTrack?.type === SelectedTrackType.DISABLED
            ? null
            : textTracks.find(t => selectedTextTrack?.value === t.index)
        }
      />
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
  videoContainer: {
    flex: 1,
  },
  videoTouchArea: {
    flex: 1,
  },
  videoPlayer: {
    flex: 1,
  },
  controlsOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: "box-none",
  },
  touchOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
    zIndex: 500,
  },
  bottomControlBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 16,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 1001,
  },
  channelNameContainer: {
    flex: 1,
    marginRight: 12,
  },
  channelNameText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
  },
  centerControls: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    transform: [{ translateY: -25 }],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  centerPlayPauseButton: {
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
  },
  centerPlayPauseText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  seekButton: {
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 18,
    width: 40,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  seekText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  settingsButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsText: {
    color: "#fff",
    fontSize: 14,
  },
  fullscreenButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  fullscreenText: {
    color: "#fff",
    fontSize: 14,
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    width: "85%",
    maxWidth: 400,
    maxHeight: "70%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  content: {
    padding: 0,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 15,
  },
  trackItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 2,
    borderRadius: 8,
    backgroundColor: "transparent",
  },
  selectedTrack: {
    backgroundColor: "#007AFF",
  },
  trackText: {
    color: "#ccc",
    fontSize: 16,
    flex: 1,
  },
  selectedTrackText: {
    color: "#fff",
    fontWeight: "500",
  },
  checkmark: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

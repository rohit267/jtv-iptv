import React, { useEffect, useRef } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Orientation from "react-native-orientation-fixed";
import VideoPlayer from "react-native-video-controls";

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
}

// Custom fullscreen button component
const CustomFullscreenButton: React.FC<{
  onPress: () => void;
  isFullscreen: boolean;
}> = ({ onPress, isFullscreen }) => {
  if (isFullscreen) return null; // Don't show fullscreen button in fullscreen mode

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
        zIndex: 1000,
      }}
    >
      <Text style={{ color: "#fff", fontSize: 12 }}>⛶</Text>
    </TouchableOpacity>
  );
};

export const VideoPlayerComponent: React.FC<VideoPlayerComponentProps> = ({
  channel,
  navigation,
  isFullscreen = false,
  style,
  onFullscreen,
}) => {
  const initialOrientation = useRef(Orientation.getInitialOrientation());

  useEffect(() => {
    if (isFullscreen) {
      Orientation.lockToLandscape();
    }

    return () => {
      if (isFullscreen && initialOrientation.current === "PORTRAIT") {
        Orientation.lockToPortrait();
      }
    };
  }, [isFullscreen]);

  const handleFullscreenPress = () => {
    console.log("Custom fullscreen button pressed");
    if (onFullscreen && !isFullscreen) {
      onFullscreen(channel);
    }
  };

    console.log("channel.playUrl:", channel);
  return (
    <View
      style={
        style ||
        (isFullscreen ? styles.fullscreenPlayer : styles.embeddedPlayer)
      }
    >
      <VideoPlayer
        source={{ uri: channel.playUrl }}
        style={styles.videoPlayer}
        navigator={navigation}
        autoplay={true}
        muted={false}
        resizeMode="cover"
        poster={channel.logo || channel.image}
        title={channel.channel_name || "Channel"}
        controlTimeout={2000}
        showOnStart={true}
        disableTimer={false}
        disableSeekbar={false}
        disableVolume={false}
        disableFullscreen={true} // Disable built-in fullscreen
        disableBack={false}
        seekColor={"#FFF"}
        tapAnywhereToPause={true}
      />
      {/* Remove the overlay that blocks video content */}
      <CustomFullscreenButton
        onPress={handleFullscreenPress}
        isFullscreen={isFullscreen}
      />
    </View>
  );
};

const styles = {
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
};

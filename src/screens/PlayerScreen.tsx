import React, { useEffect } from "react";
import { BackHandler } from "react-native";
import Orientation from "react-native-orientation-fixed";
import { VideoPlayerComponent } from "../components/VideoPlayerComponent";

export default function PlayerScreen(props: any) {
  const { channel } = props.route.params;
  const orientation = Orientation.getInitialOrientation();

  const handleExitFullscreen = (channel: any) => {
    console.log("Exiting fullscreen for channel:", channel.channel_name);

    // Restore original orientation before navigation
    if (orientation === "PORTRAIT") {
      Orientation.lockToPortrait();
    } else {
      Orientation.unlockAllOrientations();
    }

    // Pass channel info back for mobile restart functionality
    props.navigation.navigate("list", {
      restartChannel: channel,
      shouldRestartPlayer: true,
    });
  };

  useEffect(() => {
    console.log("channel", channel);
    Orientation.lockToLandscape();

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        // Always handle back press in fullscreen player
        // This will restore orientation and navigate back with player restart
        handleExitFullscreen(channel);
        return true; // Prevent default behavior
      },
    );

    return () => {
      if (orientation === "PORTRAIT") {
        Orientation.lockToPortrait();
      }
      backHandler.remove();
    };
  }, []);

  return (
    <VideoPlayerComponent
      channel={channel}
      navigation={props.navigation}
      isFullscreen={true}
      style={styles.player}
      onExitFullscreen={handleExitFullscreen}
    />
  );
}

const styles = {
  player: {
    flex: 1,
    backgroundColor: "black",
  },
};

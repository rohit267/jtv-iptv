import React, { useEffect } from "react";
import { BackHandler } from "react-native";
import Orientation from "react-native-orientation-fixed";
import { VideoPlayerComponent } from "../components/VideoPlayerComponent";

export default function PlayerScreen(props: any) {
  const { channel } = props.route.params;
  const orientation = Orientation.getInitialOrientation();

  useEffect(() => {
    console.log("channel", channel);
    Orientation.lockToLandscape();

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        props.navigation.goBack();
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
    />
  );
}

const styles = {
  player: {
    flex: 1,
    backgroundColor: "black",
  },
};

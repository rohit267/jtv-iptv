declare module "react-native-video-controls" {
  import { Component } from "react";
  import { ViewStyle } from "react-native";

  export interface VideoPlayerProps {
    source: { uri: string };
    style?: ViewStyle;
    navigator?: any;
    autoplay?: boolean;
    muted?: boolean;
    resizeMode?: "contain" | "cover" | "stretch" | "none";
    poster?: string;
    title?: string;
    onLoad?: (data: any) => void;
    onProgress?: (data: any) => void;
    onEnd?: () => void;
    onError?: (error: any) => void;
    onStart?: () => void;
    controlTimeout?: number;
    showOnStart?: boolean;
    disableTimer?: boolean;
    disableSeekbar?: boolean;
    disableVolume?: boolean;
    disableFullscreen?: boolean;
    disableBack?: boolean;
    seekColor?: string;
    tapAnywhereToPause?: boolean;
  }

  export default class VideoPlayer extends Component<VideoPlayerProps> {}
}

import { Dimensions, Platform } from "react-native";

export interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isTV: boolean;
  screenWidth: number;
  screenHeight: number;
  platform: "ios" | "android" | "web" | "windows" | "macos";
}

/**
 * Determines if the device is a mobile device based on Platform detection
 * Uses React Native Platform to distinguish between Android mobile and TV
 */
export const getDeviceInfo = (): DeviceInfo => {
  const { width, height } = Dimensions.get("window");

  // TV detection - React Native TV OS
  const isTV = Platform.isTV;

  // Mobile detection - Android mobile (not TV) or iOS
  const isMobile =
    (Platform.OS === "android" && !Platform.isTV) || Platform.OS === "ios";

  // Tablet detection - not applicable in this context, defaulting to false
  const isTablet = false;

  console.log("Device Info:", {
    width,
    height,
    platform: Platform.OS,
    platformIsTV: Platform.isTV,
    isMobile,
    isTablet,
    isTV,
  });

  return {
    isMobile,
    isTablet,
    isTV,
    screenWidth: width,
    screenHeight: height,
    platform: Platform.OS as any,
  };
};

/**
 * Simplified check for mobile devices
 */
export const isMobileDevice = (): boolean => {
  // Include both Android mobile and iOS devices as mobile
  return (Platform.OS === "android" && !Platform.isTV) || Platform.OS === "ios";
};

/**
 * Simplified check for TV devices
 */
export const isTVDevice = (): boolean => {
  return getDeviceInfo().isTV;
};

/**
 * Get optimal video player dimensions based on device type
 */
export const getVideoPlayerDimensions = (deviceInfo?: DeviceInfo) => {
  const info = deviceInfo || getDeviceInfo();

  if (info.isMobile) {
    return {
      height: 200,
      aspectRatio: 16 / 9,
    };
  } else if (info.isTablet) {
    return {
      height: 300,
      aspectRatio: 16 / 9,
    };
  } else {
    // TV or desktop - fullscreen
    return {
      flex: 1,
      aspectRatio: 16 / 9,
    };
  }
};

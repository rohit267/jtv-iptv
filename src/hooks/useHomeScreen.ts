import { useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { StorageService } from "../services/StorageService";
import { getItem } from "../utils/utils";

interface UseHomeScreenProps {
  navigation: any;
  params?: Record<string, any>;
}

export const useHomeScreen = ({ navigation, params }: UseHomeScreenProps) => {
  const [url, setUrl] = useState(
    "http://192.168.0.101:5001/playlist.m3u?q=high",
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkBaseUrl();
  }, []);

  const checkBaseUrl = async () => {
    try {
      const baseUrl = await getItem("baseUrl");
      if (baseUrl && !params?.from) {
        navigation.reset({
          index: 0,
          routes: [{ name: "list" }],
        });
      }
    } catch (error) {
      console.error("Error checking base URL:", error);
    }
  };

  const handleConnect = async () => {
    if (!url.trim()) {
      Toast.show({
        type: "error",
        text1: "Invalid URL",
        text2: "Please enter a valid server URL",
        position: "bottom",
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      await StorageService.setBaseUrl(url);
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: "list" }],
        });
      }, 500);
    } catch (error) {
      console.error("Error connecting to server:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearStorage = async () => {
    try {
      await StorageService.clearAll();
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  };

  return {
    url,
    setUrl,
    loading,
    handleConnect,
    handleClearStorage,
  };
};

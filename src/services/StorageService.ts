import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

export class StorageService {
  static async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log("AsyncStorage cleared successfully");
      Toast.show({
        type: "success",
        text1: "Storage Cleared",
        text2: "All app data has been successfully cleared",
        position: "bottom",
        visibilityTime: 3000,
      });
    } catch (error) {
      console.error("Error clearing AsyncStorage:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to clear storage data",
        position: "bottom",
        visibilityTime: 3000,
      });
      throw error;
    }
  }

  static async setBaseUrl(url: string): Promise<void> {
    try {
      await AsyncStorage.setItem("baseUrl", url);
      Toast.show({
        type: "success",
        text1: "Server Connected",
        text2: "Successfully connected to server",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (error) {
      console.error("Error saving base URL:", error);
      Toast.show({
        type: "error",
        text1: "Connection Failed",
        text2: "Unable to connect to server",
        position: "bottom",
        visibilityTime: 3000,
      });
      throw error;
    }
  }

  static async getBaseUrl(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem("baseUrl");
    } catch (error) {
      console.error("Error getting base URL:", error);
      return null;
    }
  }
}

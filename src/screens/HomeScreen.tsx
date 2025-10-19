import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { config, getItem, setItem } from "../utils";

async function clearStorage() {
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
  }
}

export default function HomeScreen(props: any) {
  const [url, setUrl] = useState(
    "http://192.168.0.101:5001/playlist.m3u?q=high",
  );
  const params = props.route.params;
  const [loading, setLoading] = useState(false);
  const [btnFocussed, setBtnFocussed] = useState(false);
  const [clearFocussed, setClearFocussed] = useState(false);
  const urlRef = useRef(null);
  useEffect(() => {
    checkBaseUrl(params);
  }, []);

  async function checkBaseUrl(params: Record<string, any>) {
    const baseUrl = await getItem("baseUrl");
    if (baseUrl && !params?.from) {
      props.navigation.reset({
        index: 0,
        routes: [{ name: "list" }],
      });
    }
  }

  async function handleGo() {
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
      await setItem("baseUrl", url);
      Toast.show({
        type: "success",
        text1: "Server Connected",
        text2: "Successfully connected to server",
        position: "bottom",
        visibilityTime: 2000,
      });
      setTimeout(() => {
        props.navigation.reset({
          index: 0,
          routes: [{ name: "list" }],
        });
      }, 500);
    } catch (error) {
      console.error("Error connecting to server:", error);
      Toast.show({
        type: "error",
        text1: "Connection Failed",
        text2: "Unable to connect to server",
        position: "bottom",
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
      <StatusBar barStyle={"light-content"} backgroundColor={"#000"} />
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              minHeight: "100%",
              backgroundColor: "#000",
            }}
          >
            {/* Left Section - Logo and Branding */}
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                paddingHorizontal: 20,
                paddingVertical: 40,
                backgroundColor: "#000",
              }}
            >
              <Image
                source={require("../assets/images/jiotv.png")}
                style={{
                  width: 180,
                  height: 180,
                  resizeMode: "contain",
                }}
              />
              <Text
                style={{
                  color: config.styles.accent,
                  fontSize: 32,
                  fontWeight: "bold",
                  marginTop: 20,
                  textAlign: "center",
                  letterSpacing: 2,
                }}
              >
                JioTV
              </Text>
              <Text
                style={{
                  color: "#888",
                  fontSize: 16,
                  marginTop: 10,
                  textAlign: "center",
                  fontStyle: "italic",
                }}
              >
                Immersive Streaming
              </Text>
            </View>

            {/* Right Section - Input and Controls */}
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                paddingHorizontal: 30,
                paddingVertical: 40,
                backgroundColor: "#111",
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: 24,
                  fontWeight: "600",
                  marginBottom: 30,
                  textAlign: "center",
                }}
              >
                Server Configuration
              </Text>

              <View style={{ width: "100%", maxWidth: 300 }}>
                <Text
                  style={{
                    color: "#ccc",
                    fontSize: 14,
                    marginBottom: 10,
                    textAlign: "left",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  Server URL
                </Text>

                <TextInput
                  style={{
                    width: "100%",
                    height: 60,
                    borderColor: config.styles.accent,
                    borderWidth: 2,
                    borderRadius: 12,
                    color: "#fff",
                    paddingHorizontal: 20,
                    backgroundColor: "#222",
                    fontSize: 16,
                    marginBottom: 25,
                    elevation: 8,
                    shadowColor: config.styles.accent,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 6,
                  }}
                  value={url}
                  onChangeText={e => setUrl(e)}
                  ref={urlRef}
                  placeholder="Enter M3U8 playlist URL"
                  placeholderTextColor="#666"
                  returnKeyType="go"
                  onSubmitEditing={handleGo}
                  autoCapitalize="none"
                  autoCorrect={false}
                  multiline={false}
                />

                <TouchableOpacity
                  style={{
                    width: "100%",
                    height: btnFocussed ? 70 : 60,
                    backgroundColor: config.styles.accent,
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 12,
                    marginBottom: 20,
                    elevation: 8,
                    shadowColor: config.styles.accent,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.4,
                    shadowRadius: 8,
                    transform: [{ scale: btnFocussed ? 1.02 : 1 }],
                  }}
                  onPressIn={() => setBtnFocussed(true)}
                  onPressOut={() => setBtnFocussed(false)}
                  disabled={loading}
                  onPress={handleGo}
                >
                  <Text
                    style={{
                      color: "#000",
                      fontSize: 18,
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      letterSpacing: 1,
                    }}
                  >
                    {loading ? "Connecting..." : "Connect"}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    width: "100%",
                    height: clearFocussed ? 55 : 50,
                    backgroundColor: "transparent",
                    borderColor: "#555",
                    borderWidth: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 12,
                    transform: [{ scale: clearFocussed ? 1.02 : 1 }],
                  }}
                  onPressIn={() => setClearFocussed(true)}
                  onPressOut={() => setClearFocussed(false)}
                  onPress={clearStorage}
                >
                  <Text
                    style={{
                      color: "#888",
                      fontSize: 14,
                      fontWeight: "500",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Clear All Data
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

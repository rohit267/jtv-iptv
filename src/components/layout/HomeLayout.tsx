import React from "react";
import { Image, ScrollView, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { config } from "../../utils/utils";

interface HomeLayoutProps {
  children: React.ReactNode;
}

export const HomeLayout: React.FC<HomeLayoutProps> = ({ children }) => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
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
                source={require("../../assets/images/jiotv.png")}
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

            {/* Right Section - Content */}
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

              <View style={{ width: "100%", maxWidth: 300 }}>{children}</View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

import React from "react";
import { Image, ScrollView, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { isMobileDevice } from "../../utils/deviceUtils";
import { config } from "../../utils/utils";

interface HomeLayoutProps {
  children: React.ReactNode;
}

// Helper function to get responsive styles
const getResponsiveStyles = (isMobile: boolean) => {
  return {
    logoSection: {
      flex: isMobile ? 0 : 1,
      justifyContent: "center" as const,
      alignItems: "center" as const,
      paddingHorizontal: 20,
      paddingVertical: isMobile ? 30 : 40,
      paddingBottom: isMobile ? 10 : 20,
      backgroundColor: "#000",
      ...(isMobile ? {} : { minHeight: "100%" as const }),
    },
    logoImage: {
      width: isMobile ? 120 : 180,
      height: isMobile ? 120 : 180,
      resizeMode: "contain" as const,
    },
    logoTitle: {
      color: config.styles.accent,
      fontSize: isMobile ? 24 : 32,
      fontWeight: "bold" as const,
      marginTop: isMobile ? 15 : 20,
      textAlign: "center" as const,
      letterSpacing: 2,
    },
    logoSubtitle: {
      color: "#888",
      fontSize: isMobile ? 14 : 16,
      marginTop: isMobile ? 5 : 10,
      textAlign: "center" as const,
      fontStyle: "italic" as const,
    },
    contentSection: {
      flex: 1,
      alignItems: "center" as const,
      paddingHorizontal: isMobile ? 20 : 30,
      paddingVertical: isMobile ? 10 : 20,
      paddingTop: isMobile ? 5 : 10,
      backgroundColor: isMobile ? "#000000ff" : "#111",
    },
    contentTitle: {
      color: "#fff",
      fontSize: isMobile ? 20 : 24,
      fontWeight: "600" as const,
      marginBottom: isMobile ? 20 : 30,
      textAlign: "center" as const,
    },
    contentContainer: {
      width: "100%" as const,
      maxWidth: isMobile ? 350 : 300,
    },
  };
};

export const HomeLayout: React.FC<HomeLayoutProps> = ({ children }) => {
  const isMobile = isMobileDevice();
  const styles = getResponsiveStyles(isMobile);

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
              flexDirection: isMobile ? "column" : "row",
              minHeight: "100%",
              backgroundColor: "#000",
            }}
          >
            {/* Logo and Branding Section */}
            <View style={styles.logoSection}>
              <Image
                source={require("../../assets/images/jiotv.png")}
                style={styles.logoImage}
              />
              <Text style={styles.logoTitle}>JTV</Text>
              <Text style={styles.logoSubtitle}>Universal M3U Player</Text>
            </View>

            {/* Content Section */}
            <View style={styles.contentSection}>
              <Text style={styles.contentTitle}>Playlist Configuration</Text>

              <View style={styles.contentContainer}>{children}</View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

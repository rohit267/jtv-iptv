import React from "react";
import {
  AppState,
  BackHandler,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChannelSection } from "../components/ui/ChannelSection";
import { LanguageFilter } from "../components/ui/LanguageFilter";
import { VideoPlayerComponent } from "../components/VideoPlayerComponent";
import { useListScreen } from "../hooks/useListScreen";
import { isMobileDevice } from "../utils/deviceUtils";
import { config } from "../utils/utils";

interface ListScreenProps {
  readonly navigation: any;
  readonly route?: any;
}

export default function ListScreen({ navigation, route }: ListScreenProps) {
  const {
    recents,
    selectedLanguage,
    search,
    loading,
    headerFocused,
    focusedLanguageIndex,
    currentPlayingChannel,
    forceEmbeddedMode,
    firstChannelRef,
    playChannel,
    goToFullscreen,
    stopCurrentChannel,
    handleLanguageSelect,
    handleSearch,
    navigateToHome,
    setHeaderFocused,
    setFocusedLanguageIndex,
    getChannelsByGenre,
    languages,
  } = useListScreen({ navigation, route });

  const channelsByGenre = getChannelsByGenre();

  // Component cleanup on unmount
  React.useEffect(() => {
    return () => {
      console.log("ListScreen unmounting - final cleanup");
      stopCurrentChannel();
    };
  }, [stopCurrentChannel]);

  // Handle back button press to stop player and exit app
  React.useEffect(() => {
    const handleBackPress = () => {
      // Stop current playing channel before exiting
      console.log("Back button pressed - stopping player before exit");
      stopCurrentChannel();

      // Use setTimeout to ensure state is cleared before exiting
      setTimeout(() => {
        BackHandler.exitApp();
      }, 100);

      return true; // Always prevent default behavior
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );

    return () => backHandler.remove();
  }, [navigation, stopCurrentChannel]);

  // Handle app state changes to stop player when app goes to background
  React.useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      console.log("ListScreen: App state changed to:", nextAppState);
      if (nextAppState === "background") {
        // Only stop when truly going to background, add delay to avoid race conditions
        console.log("App going to background - stopping player after delay");
        setTimeout(() => {
          stopCurrentChannel();
        }, 500);
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      subscription?.remove();
    };
  }, [stopCurrentChannel]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <ScrollView
        style={{
          backgroundColor: "#000",
          height: "100%",
          width: "100%",
          padding: 15,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
            paddingHorizontal: 5,
          }}
        >
          <TouchableOpacity
            onPress={navigateToHome}
            onFocus={() => setHeaderFocused(true)}
            onBlur={() => setHeaderFocused(false)}
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 8,
              borderWidth: headerFocused ? 2 : 0,
              borderColor: headerFocused ? config.styles.accent : "transparent",
            }}
          >
            <Text
              style={{
                color: headerFocused ? config.styles.accent : "#fff",
                fontSize: 22,
                fontWeight: "bold",
                letterSpacing: 1,
              }}
            >
              JTV
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TextInput
              style={{
                backgroundColor: "#222",
                color: "#fff",
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontSize: 16,
                borderWidth: 1,
                borderColor: "#333",
                width: 160,
              }}
              placeholder="Search"
              placeholderTextColor="#999"
              value={search}
              onChangeText={handleSearch}
            />
          </View>
        </View>

        {/* Mobile Video Player - show when mobile device detected OR forced embedded mode */}
        {(isMobileDevice() || forceEmbeddedMode) && currentPlayingChannel && (
          <View style={{ marginBottom: 15 }}>
            <VideoPlayerComponent
              channel={currentPlayingChannel}
              navigation={navigation}
              isFullscreen={false}
              onFullscreen={goToFullscreen}
            />
          </View>
        )}

        {/* Language Filter */}
        <LanguageFilter
          languages={languages}
          selectedLanguage={selectedLanguage}
          onLanguageSelect={handleLanguageSelect}
          focusedLanguageIndex={focusedLanguageIndex}
          onFocusChange={setFocusedLanguageIndex}
        />

        {/* Recents Section */}
        {recents.length > 0 && (
          <ChannelSection
            title="Recents"
            channels={recents}
            onChannelPress={playChannel}
          />
        )}

        {/* Genre Sections */}
        {channelsByGenre.map((genre, index) => (
          <ChannelSection
            key={genre.key}
            title={genre.title}
            channels={genre.channels}
            onChannelPress={playChannel}
            firstChannelRef={index === 0 ? firstChannelRef : undefined}
            isFirstSection={index === 0}
          />
        ))}

        {/* Loading State */}
        {loading && (
          <Text
            style={{
              color: "#fff",
              textAlign: "center",
              fontSize: 16,
              marginTop: 20,
            }}
          >
            Loading...
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

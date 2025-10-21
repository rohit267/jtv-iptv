import React from "react";
import {
  AppState,
  BackHandler,
  FlatList,
  ListRenderItem,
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

interface SectionData {
  type:
    | "header"
    | "player"
    | "language-filter"
    | "recents"
    | "genre"
    | "loading";
  data?: any;
  key: string;
}

// Memoized header component
const ListHeader = React.memo(
  ({
    headerFocused,
    search,
    navigateToHome,
    setHeaderFocused,
    handleSearch,
  }: {
    headerFocused: boolean;
    search: string;
    navigateToHome: () => void;
    setHeaderFocused: (focused: boolean) => void;
    handleSearch: (text: string) => void;
  }) => (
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
  ),
);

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

  const channelsByGenre = getChannelsByGenre;

  // Component cleanup on unmount
  React.useEffect(() => {
    return () => {
      stopCurrentChannel();
    };
  }, [stopCurrentChannel]);

  // Handle back button press to stop player and exit app
  React.useEffect(() => {
    const handleBackPress = () => {
      // Stop current playing channel before exiting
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
      if (nextAppState === "background") {
        // Only stop when truly going to background, add delay to avoid race conditions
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

  // Memoize the sections data to prevent unnecessary recalculations
  const sectionsData = React.useMemo(() => {
    const sections: SectionData[] = [];

    // Header section
    sections.push({ type: "header", key: "header" });

    // Video player section (mobile)
    if ((isMobileDevice() || forceEmbeddedMode) && currentPlayingChannel) {
      sections.push({
        type: "player",
        key: "player",
        data: currentPlayingChannel,
      });
    }

    // Language filter section
    sections.push({ type: "language-filter", key: "language-filter" });

    // Recents section
    if (recents.length > 0) {
      sections.push({
        type: "recents",
        key: "recents",
        data: recents,
      });
    }

    // Genre sections
    for (let index = 0; index < channelsByGenre.length; index++) {
      const genre = channelsByGenre[index];
      sections.push({
        type: "genre",
        key: `genre-${genre.key}`,
        data: { ...genre, isFirstSection: index === 0 },
      });
    }

    // Loading section
    if (loading) {
      sections.push({ type: "loading", key: "loading" });
    }

    return sections;
  }, [
    isMobileDevice,
    forceEmbeddedMode,
    currentPlayingChannel,
    recents,
    channelsByGenre,
    loading,
  ]);

  const renderSection: ListRenderItem<SectionData> = React.useCallback(
    ({ item, index }) => {
      switch (item.type) {
        case "header":
          return (
            <ListHeader
              headerFocused={headerFocused}
              search={search}
              navigateToHome={navigateToHome}
              setHeaderFocused={setHeaderFocused}
              handleSearch={handleSearch}
            />
          );

        case "player":
          return (
            <View style={{ marginBottom: 15 }}>
              <VideoPlayerComponent
                channel={item.data}
                navigation={navigation}
                isFullscreen={false}
                onFullscreen={goToFullscreen}
              />
            </View>
          );

        case "language-filter":
          return (
            <LanguageFilter
              languages={languages}
              selectedLanguage={selectedLanguage}
              onLanguageSelect={handleLanguageSelect}
              focusedLanguageIndex={focusedLanguageIndex}
              onFocusChange={setFocusedLanguageIndex}
            />
          );

        case "recents":
          return (
            <ChannelSection
              title="Recents"
              channels={item.data}
              onChannelPress={playChannel}
            />
          );

        case "genre":
          return (
            <ChannelSection
              title={item.data.title}
              channels={item.data.channels}
              onChannelPress={playChannel}
              firstChannelRef={
                item.data.isFirstSection ? firstChannelRef : undefined
              }
              isFirstSection={item.data.isFirstSection}
            />
          );

        case "loading":
          return (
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
          );

        default:
          return null;
      }
    },
    [
      headerFocused,
      search,
      navigateToHome,
      setHeaderFocused,
      handleSearch,
      navigation,
      goToFullscreen,
      languages,
      selectedLanguage,
      handleLanguageSelect,
      focusedLanguageIndex,
      setFocusedLanguageIndex,
      playChannel,
      firstChannelRef,
    ],
  );

  const getItemLayout = React.useCallback(
    (data: any, index: number) => {
      const item = sectionsData[index];
      let height = 0;

      switch (item?.type) {
        case "header":
          height = 60;
          break;
        case "player":
          height = 220;
          break;
        case "language-filter":
          height = 80;
          break;
        case "recents":
        case "genre":
          height = 150;
          break;
        case "loading":
          height = 50;
          break;
        default:
          height = 50;
      }

      return {
        length: height,
        offset: height * index,
        index,
      };
    },
    [sectionsData],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <FlatList
        data={sectionsData}
        renderItem={renderSection}
        keyExtractor={item => item.key}
        style={{
          backgroundColor: "#000",
          paddingHorizontal: 15,
        }}
        contentContainerStyle={{
          paddingTop: 15,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        updateCellsBatchingPeriod={50}
        initialNumToRender={8}
        windowSize={10}
        getItemLayout={getItemLayout}
      />
    </SafeAreaView>
  );
}

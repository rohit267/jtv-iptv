import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { HomeLayout } from "../components/layout/HomeLayout";
import { FocusableButton } from "../components/ui/FocusableButton";
import { PlaylistList } from "../components/ui/PlaylistList";
import { StyledInput } from "../components/ui/StyledInput";
import { useHomeScreen } from "../hooks/useHomeScreen";
import { config } from "../utils/utils";

interface HomeScreenProps {
  readonly navigation: any;
  readonly route: {
    readonly params?: Record<string, any>;
  };
}

// Default Language Selector Component
const DefaultLanguageSelector = React.memo(
  ({
    defaultLanguage,
    setDefaultLanguage,
  }: {
    defaultLanguage: number;
    setDefaultLanguage: (index: number) => void;
  }) => (
    <View
      style={{
        marginBottom: 20,
        padding: 16,
        backgroundColor: "#1a1a1a",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#333",
      }}
    >
      <Text
        style={{
          color: "#fff",
          fontSize: 16,
          fontWeight: "bold",
          marginBottom: 12,
          textAlign: "center",
        }}
      >
        Default Language Filter
      </Text>
      <Text
        style={{
          color: "#aaa",
          fontSize: 12,
          marginBottom: 12,
          textAlign: "center",
        }}
      >
        This will be applied when you enter the channel list
      </Text>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          justifyContent: "center",
        }}
      >
        {config.languages.map((language, index) => {
          const isSelected = defaultLanguage === index;
          return (
            <TouchableOpacity
              key={`${language}-${index}`}
              onPress={() => setDefaultLanguage(index)}
              style={{
                backgroundColor: isSelected ? config.styles.accent : "#333",
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: isSelected ? config.styles.accent : "#555",
                minWidth: 60,
              }}
            >
              <Text
                style={{
                  color: isSelected ? "#000" : "#fff",
                  fontSize: 12,
                  fontWeight: isSelected ? "bold" : "normal",
                  textAlign: "center",
                }}
                numberOfLines={1}
              >
                {language}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  ),
);

export default function HomeScreen({ navigation, route }: HomeScreenProps) {
  const {
    url,
    setUrl,
    loading,
    handleClearStorage,
    savedPlaylists,
    showPlaylistView,
    handleOpenPlaylist,
    handleDeletePlaylist,
    handleAddNewPlaylist,
    handleClearAllPlaylists,
    handleTogglePlaylistView,
    handleConnectAndSave,
    defaultLanguage,
    setDefaultLanguage,
  } = useHomeScreen({
    navigation,
    params: route.params,
  });

  return (
    <HomeLayout>
      {/* Default Language Selector - show only when not in playlist view */}
      {!showPlaylistView && (
        <DefaultLanguageSelector
          defaultLanguage={defaultLanguage}
          setDefaultLanguage={setDefaultLanguage}
        />
      )}

      {showPlaylistView ? (
        <PlaylistList
          playlists={savedPlaylists}
          onOpenPlaylist={handleOpenPlaylist}
          onDeletePlaylist={handleDeletePlaylist}
          onAddNewPlaylist={handleAddNewPlaylist}
          onClearAllPlaylists={handleClearAllPlaylists}
          loading={loading}
        />
      ) : (
        <>
          <StyledInput
            label="M3U Playlist URL"
            value={url}
            onChangeText={setUrl}
            placeholder="Enter any M3U/M3U8 playlist URL"
            onSubmitEditing={handleConnectAndSave}
            returnKeyType="go"
          />

          <FocusableButton
            title={loading ? "Connecting..." : "Connect & Save"}
            onPress={handleConnectAndSave}
            variant="primary"
            loading={loading}
            disabled={loading}
          />

          <FocusableButton
            title={`Manage Playlists (${savedPlaylists.length})`}
            onPress={handleTogglePlaylistView}
            variant="secondary"
            disabled={loading}
          />

          <FocusableButton
            title="Clear All Data"
            onPress={handleClearStorage}
            variant="secondary"
            disabled={loading}
          />
        </>
      )}

      {showPlaylistView && (
        <FocusableButton
          title="Back to URL Input"
          onPress={handleTogglePlaylistView}
          variant="secondary"
          style={{ marginTop: 20 }}
        />
      )}
    </HomeLayout>
  );
}

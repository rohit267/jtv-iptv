import React from "react";
import { HomeLayout } from "../components/layout/HomeLayout";
import { FocusableButton } from "../components/ui/FocusableButton";
import { PlaylistList } from "../components/ui/PlaylistList";
import { StyledInput } from "../components/ui/StyledInput";
import { useHomeScreen } from "../hooks/useHomeScreen";

interface HomeScreenProps {
  readonly navigation: any;
  readonly route: {
    readonly params?: Record<string, any>;
  };
}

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
  } = useHomeScreen({
    navigation,
    params: route.params,
  });

  return (
    <HomeLayout>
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

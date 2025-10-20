import React, { useState } from "react";
import { Alert, Modal, ScrollView, Text, View } from "react-native";
import { SavedPlaylist } from "../../services/PlaylistManager";
import { FocusableButton } from "./FocusableButton";
import { PlaylistItem } from "./PlaylistItem";
import { StyledInput } from "./StyledInput";

interface PlaylistListProps {
  playlists: SavedPlaylist[];
  onOpenPlaylist: (playlist: SavedPlaylist) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onAddNewPlaylist: (url: string, name?: string) => void;
  onClearAllPlaylists: () => void;
  loading?: boolean;
}

export const PlaylistList: React.FC<PlaylistListProps> = ({
  playlists,
  onOpenPlaylist,
  onDeletePlaylist,
  onAddNewPlaylist,
  onClearAllPlaylists,
  loading = false,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPlaylistUrl, setNewPlaylistUrl] = useState("");
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const handleAddPlaylist = () => {
    if (!newPlaylistUrl.trim()) {
      Alert.alert("Invalid URL", "Please enter a valid playlist URL");
      return;
    }

    onAddNewPlaylist(
      newPlaylistUrl.trim(),
      newPlaylistName.trim() || undefined,
    );
    setNewPlaylistUrl("");
    setNewPlaylistName("");
    setShowAddModal(false);
  };

  const handleClearAll = () => {
    if (playlists.length === 0) return;

    Alert.alert(
      "Clear All Playlists",
      "Are you sure you want to delete all saved playlists? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: onClearAllPlaylists,
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            color: "#fff",
            fontSize: 18,
            fontWeight: "600",
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Saved Playlists ({playlists.length})
        </Text>
        <Text
          style={{
            color: "#888",
            fontSize: 14,
            textAlign: "center",
            marginBottom: 16,
          }}
        >
          Tap a playlist to open it, or add a new one
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={{ marginBottom: 20 }}>
        <FocusableButton
          title="Add New Playlist"
          onPress={() => setShowAddModal(true)}
          variant="primary"
          disabled={loading}
        />

        {playlists.length > 0 && (
          <FocusableButton
            title="Clear All Playlists"
            onPress={handleClearAll}
            variant="secondary"
            disabled={loading}
          />
        )}
      </View>

      {/* Playlists List */}
      {playlists.length === 0 ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: 40,
          }}
        >
          <Text
            style={{
              color: "#666",
              fontSize: 16,
              textAlign: "center",
              marginBottom: 20,
            }}
          >
            No saved playlists yet
          </Text>
          <Text
            style={{
              color: "#888",
              fontSize: 14,
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            Add your first playlist by tapping{"\n"}"Add New Playlist" above
          </Text>
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        >
          {playlists.map(playlist => (
            <PlaylistItem
              key={playlist.id}
              playlist={playlist}
              onOpen={onOpenPlaylist}
              onDelete={onDeletePlaylist}
            />
          ))}
        </ScrollView>
      )}

      {/* Add Playlist Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 20,
          }}
        >
          <View
            style={{
              backgroundColor: "#111",
              borderRadius: 16,
              padding: 24,
              width: "100%",
              maxWidth: 400,
              borderWidth: 1,
              borderColor: "#333",
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: "600",
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              Add New Playlist
            </Text>

            <StyledInput
              label="Playlist URL"
              value={newPlaylistUrl}
              onChangeText={setNewPlaylistUrl}
              placeholder="Enter M3U/M3U8 playlist URL"
              autoCapitalize="none"
              returnKeyType="next"
            />

            <StyledInput
              label="Playlist Name (Optional)"
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              placeholder="Enter a custom name"
              returnKeyType="done"
              onSubmitEditing={handleAddPlaylist}
            />

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <FocusableButton
                  title="Cancel"
                  onPress={() => {
                    setShowAddModal(false);
                    setNewPlaylistUrl("");
                    setNewPlaylistName("");
                  }}
                  variant="secondary"
                />
              </View>
              <View style={{ flex: 1 }}>
                <FocusableButton
                  title="Add Playlist"
                  onPress={handleAddPlaylist}
                  variant="primary"
                  disabled={!newPlaylistUrl.trim()}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

import React, { useState } from "react";
import { Alert, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { SavedPlaylist } from "../../services/PlaylistManager";
import { config } from "../../utils/utils";

interface PlaylistItemProps {
  playlist: SavedPlaylist;
  onOpen: (playlist: SavedPlaylist) => void;
  onDelete: (playlistId: string) => void;
  style?: ViewStyle;
}

export const PlaylistItem: React.FC<PlaylistItemProps> = ({
  playlist,
  onOpen,
  onDelete,
  style,
}) => {
  const [focused, setFocused] = useState(false);

  const handleDelete = () => {
    Alert.alert(
      "Delete Playlist",
      `Are you sure you want to delete "${playlist.name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete(playlist.id),
        },
      ],
    );
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Unknown";
    }
  };

  const getItemStyle = (): ViewStyle => ({
    backgroundColor: focused ? "#222" : "#111",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: focused ? 2 : 1,
    borderColor: focused ? config.styles.accent : "#333",
    transform: [{ scale: focused ? 1.02 : 1 }],
    elevation: focused ? 6 : 2,
    shadowColor: focused ? config.styles.accent : "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: focused ? 0.3 : 0.1,
    shadowRadius: focused ? 6 : 3,
    ...style,
  });

  return (
    <TouchableOpacity
      style={getItemStyle()}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={() => onOpen(playlist)}
      activeOpacity={0.8}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text
            style={{
              color: focused ? "#fff" : "#ddd",
              fontSize: 16,
              fontWeight: "600",
              marginBottom: 4,
            }}
            numberOfLines={1}
          >
            {playlist.name}
          </Text>

          <Text
            style={{
              color: "#888",
              fontSize: 12,
              marginBottom: 6,
            }}
            numberOfLines={1}
          >
            {playlist.url}
          </Text>

          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={{ color: "#666", fontSize: 11 }}>
              Added: {formatDate(playlist.createdAt)}
            </Text>
            {playlist.lastUsed && (
              <Text style={{ color: "#666", fontSize: 11 }}>
                Last used: {formatDate(playlist.lastUsed)}
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={handleDelete}
          style={{
            backgroundColor: focused ? "#ff4444" : "#333",
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 6,
            marginLeft: 8,
          }}
        >
          <Text
            style={{
              color: focused ? "#fff" : "#888",
              fontSize: 12,
              fontWeight: "500",
            }}
          >
            Delete
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

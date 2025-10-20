import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";

export interface SavedPlaylist {
  id: string;
  name: string;
  url: string;
  createdAt: string;
  lastUsed?: string;
}

export class PlaylistManager {
  private static readonly PLAYLISTS_KEY = "saved_playlists";

  static async getSavedPlaylists(): Promise<SavedPlaylist[]> {
    try {
      const storedPlaylists = await AsyncStorage.getItem(this.PLAYLISTS_KEY);
      if (!storedPlaylists) {
        return [];
      }
      return JSON.parse(storedPlaylists);
    } catch (error) {
      console.error("Error getting saved playlists:", error);
      return [];
    }
  }

  static async savePlaylist(
    url: string,
    name?: string,
  ): Promise<SavedPlaylist> {
    try {
      const existingPlaylists = await this.getSavedPlaylists();

      // Check if playlist already exists
      const existingPlaylist = existingPlaylists.find(p => p.url === url);
      if (existingPlaylist) {
        // Update last used timestamp
        existingPlaylist.lastUsed = new Date().toISOString();
        await this.updatePlaylist(existingPlaylist);
        return existingPlaylist;
      }

      // Create new playlist
      const newPlaylist: SavedPlaylist = {
        id: Date.now().toString(),
        name: name || this.generatePlaylistName(url),
        url,
        createdAt: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
      };

      const updatedPlaylists = [...existingPlaylists, newPlaylist];
      await AsyncStorage.setItem(
        this.PLAYLISTS_KEY,
        JSON.stringify(updatedPlaylists),
      );

      Toast.show({
        type: "success",
        text1: "Playlist Saved",
        text2: `${newPlaylist.name} has been saved`,
        position: "bottom",
        visibilityTime: 2000,
      });

      return newPlaylist;
    } catch (error) {
      console.error("Error saving playlist:", error);
      Toast.show({
        type: "error",
        text1: "Save Failed",
        text2: "Unable to save playlist",
        position: "bottom",
        visibilityTime: 3000,
      });
      throw error;
    }
  }

  static async updatePlaylist(updatedPlaylist: SavedPlaylist): Promise<void> {
    try {
      const existingPlaylists = await this.getSavedPlaylists();
      const updatedPlaylists = existingPlaylists.map(p =>
        p.id === updatedPlaylist.id ? updatedPlaylist : p,
      );

      await AsyncStorage.setItem(
        this.PLAYLISTS_KEY,
        JSON.stringify(updatedPlaylists),
      );
    } catch (error) {
      console.error("Error updating playlist:", error);
      throw error;
    }
  }

  static async deletePlaylist(playlistId: string): Promise<void> {
    try {
      const existingPlaylists = await this.getSavedPlaylists();
      const filteredPlaylists = existingPlaylists.filter(
        p => p.id !== playlistId,
      );

      await AsyncStorage.setItem(
        this.PLAYLISTS_KEY,
        JSON.stringify(filteredPlaylists),
      );

      Toast.show({
        type: "success",
        text1: "Playlist Deleted",
        text2: "Playlist has been removed",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (error) {
      console.error("Error deleting playlist:", error);
      Toast.show({
        type: "error",
        text1: "Delete Failed",
        text2: "Unable to delete playlist",
        position: "bottom",
        visibilityTime: 3000,
      });
      throw error;
    }
  }

  static async clearAllPlaylists(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.PLAYLISTS_KEY);
      Toast.show({
        type: "success",
        text1: "All Playlists Cleared",
        text2: "All saved playlists have been removed",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (error) {
      console.error("Error clearing playlists:", error);
      throw error;
    }
  }

  private static generatePlaylistName(url: string): string {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;
      const pathname = urlObj.pathname;

      // Extract meaningful name from URL
      if (pathname.includes(".m3u")) {
        const filename =
          pathname
            .split("/")
            .pop()
            ?.replace(/\.(m3u8?|ts)$/, "") || "";
        if (filename && filename !== "playlist") {
          return filename.charAt(0).toUpperCase() + filename.slice(1);
        }
      }

      return hostname || "Unknown Playlist";
    } catch {
      return "Custom Playlist";
    }
  }

  static async getRecentPlaylists(limit: number = 5): Promise<SavedPlaylist[]> {
    try {
      const playlists = await this.getSavedPlaylists();
      return playlists
        .filter(p => p.lastUsed)
        .sort(
          (a, b) =>
            new Date(b.lastUsed!).getTime() - new Date(a.lastUsed!).getTime(),
        )
        .slice(0, limit);
    } catch (error) {
      console.error("Error getting recent playlists:", error);
      return [];
    }
  }
}

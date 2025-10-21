import { useCallback, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { PlaylistManager, SavedPlaylist } from "../services/PlaylistManager";
import { StorageService } from "../services/StorageService";
import { getItem, setItem } from "../utils/utils";

interface UseHomeScreenProps {
  navigation: any;
  params?: Record<string, any>;
}

export const useHomeScreen = ({ navigation, params }: UseHomeScreenProps) => {
  const [url, setUrl] = useState(
    "http://192.168.0.101:5001/playlist.m3u?q=high",
  );
  const [loading, setLoading] = useState(false);
  const [savedPlaylists, setSavedPlaylists] = useState<SavedPlaylist[]>([]);
  const [showPlaylistView, setShowPlaylistView] = useState(false);
  const [defaultLanguage, setDefaultLanguage] = useState(0); // 0 = "All" by default

  useEffect(() => {
    checkBaseUrl();
    loadSavedPlaylists();
    loadDefaultLanguage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSavedPlaylists = useCallback(async () => {
    try {
      const playlists = await PlaylistManager.getSavedPlaylists();
      setSavedPlaylists(playlists);
    } catch (error) {
      console.error("Error loading saved playlists:", error);
    }
  }, []);

  const loadDefaultLanguage = useCallback(async () => {
    try {
      const savedLanguage = await getItem("defaultLanguage");
      if (savedLanguage) {
        setDefaultLanguage(Number.parseInt(savedLanguage, 10));
      }
    } catch (error) {
      console.error("Error loading default language:", error);
    }
  }, []);

  const handleSetDefaultLanguage = useCallback(
    async (languageIndex: number) => {
      try {
        setDefaultLanguage(languageIndex);
        await setItem("defaultLanguage", languageIndex.toString());
      } catch (error) {
        console.error("Error saving default language:", error);
      }
    },
    [],
  );

  const checkBaseUrl = useCallback(async () => {
    try {
      const baseUrl = await getItem("baseUrl");
      if (baseUrl && !params?.from) {
        navigation.reset({
          index: 0,
          routes: [{ name: "list" }],
        });
      }
    } catch (error) {
      console.error("Error checking base URL:", error);
    }
  }, [navigation, params]);

  const handleConnect = async () => {
    if (!url.trim()) {
      Toast.show({
        type: "error",
        text1: "Invalid URL",
        text2: "Please enter a valid M3U/M3U8 playlist URL",
        position: "bottom",
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      await StorageService.setBaseUrl(url);
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: "list" }],
        });
      }, 500);
    } catch (error) {
      console.error("Error connecting to server:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearStorage = useCallback(async () => {
    try {
      await StorageService.clearAll();
      await PlaylistManager.clearAllPlaylists();
      setSavedPlaylists([]);
      setDefaultLanguage(0); // Reset to "All" languages
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  }, []);

  const handleOpenPlaylist = useCallback(
    async (playlist: SavedPlaylist) => {
      setUrl(playlist.url);
      setLoading(true);
      try {
        // Update last used timestamp
        playlist.lastUsed = new Date().toISOString();
        await PlaylistManager.updatePlaylist(playlist);

        // Set as current playlist and navigate
        await StorageService.setBaseUrl(playlist.url);
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{ name: "list" }],
          });
        }, 500);
      } catch (error) {
        console.error("Error opening playlist:", error);
      } finally {
        setLoading(false);
      }
    },
    [navigation],
  );

  const handleDeletePlaylist = useCallback(
    async (playlistId: string) => {
      try {
        await PlaylistManager.deletePlaylist(playlistId);
        await loadSavedPlaylists();
      } catch (error) {
        console.error("Error deleting playlist:", error);
      }
    },
    [loadSavedPlaylists],
  );

  const handleAddNewPlaylist = useCallback(
    async (playlistUrl: string, name?: string) => {
      try {
        await PlaylistManager.savePlaylist(playlistUrl, name);
        await loadSavedPlaylists();
      } catch (error) {
        console.error("Error adding playlist:", error);
      }
    },
    [loadSavedPlaylists],
  );

  const handleClearAllPlaylists = useCallback(async () => {
    try {
      await PlaylistManager.clearAllPlaylists();
      setSavedPlaylists([]);
    } catch (error) {
      console.error("Error clearing playlists:", error);
    }
  }, []);

  const handleTogglePlaylistView = useCallback(() => {
    setShowPlaylistView(!showPlaylistView);
  }, [showPlaylistView]);

  const handleConnectAndSave = useCallback(async () => {
    if (!url.trim()) {
      Toast.show({
        type: "error",
        text1: "Invalid URL",
        text2: "Please enter a valid M3U/M3U8 playlist URL",
        position: "bottom",
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      // Save the playlist first
      await PlaylistManager.savePlaylist(url);
      await loadSavedPlaylists();

      // Then connect to it
      await StorageService.setBaseUrl(url);
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: "list" }],
        });
      }, 500);
    } catch (error) {
      console.error("Error connecting to server:", error);
    } finally {
      setLoading(false);
    }
  }, [url, navigation, loadSavedPlaylists]);

  return {
    url,
    setUrl,
    loading,
    handleConnect,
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
    setDefaultLanguage: handleSetDefaultLanguage,
  };
};

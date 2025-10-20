import { useCallback, useEffect, useRef, useState } from "react";
import { isMobileDevice } from "../utils/deviceUtils";
import {
  Channel,
  config,
  getItem,
  parseM3U8ToJSON,
  setItem,
} from "../utils/utils";

interface UseListScreenProps {
  navigation: any;
  route?: any;
}

export const useListScreen = ({ navigation, route }: UseListScreenProps) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [originalChannels, setOriginalChannels] = useState<Channel[]>([]);
  const [recents, setRecents] = useState<Channel[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState(0); // All languages as default
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [headerFocused, setHeaderFocused] = useState(false);
  const [focusedLanguageIndex, setFocusedLanguageIndex] = useState<
    number | null
  >(null);
  const [currentPlayingChannel, setCurrentPlayingChannel] =
    useState<Channel | null>(null);
  const [forceEmbeddedMode, setForceEmbeddedMode] = useState(false);
  const firstChannelRef = useRef<any>(null);
  const lastFullscreenChannelRef = useRef<Channel | null>(null);

  useEffect(() => {
    fetchChannelData();
    setTimeout(fetchRecents, 100);
  }, []);

  // Handle route params for fullscreen exit functionality
  useEffect(() => {
    if (route?.params?.shouldRestartPlayer && route?.params?.restartChannel) {
      const channelToRestart = route?.params?.restartChannel;
      console.log(
        "Received restart request for channel:",
        channelToRestart?.channel_name,
      );

      // Only restart on mobile devices or when forced embedded mode
      if (isMobileDevice() || forceEmbeddedMode) {
        console.log("Restarting embedded player from route params");
        setTimeout(() => {
          setCurrentPlayingChannel(channelToRestart);
        }, 100);
      }

      // Clear the route params
      navigation.setParams({
        shouldRestartPlayer: false,
        restartChannel: null,
      });
    }
  }, [route?.params, navigation, forceEmbeddedMode]);

  // Handle navigation focus/blur for fullscreen exit functionality
  useEffect(() => {
    const unsubscribeFocus = navigation.addListener("focus", () => {
      console.log("ListScreen focused - checking if returning from fullscreen");

      // Check if we have a stored channel from fullscreen and we're on mobile
      if (
        lastFullscreenChannelRef.current &&
        (isMobileDevice() || forceEmbeddedMode)
      ) {
        console.log(
          "Returning from fullscreen on mobile - restarting embedded player",
        );
        const channelToRestart = lastFullscreenChannelRef.current;
        lastFullscreenChannelRef.current = null; // Clear the ref

        // Restart the embedded player after a small delay
        setTimeout(() => {
          setCurrentPlayingChannel(channelToRestart);
        }, 100);
      }
    });

    const unsubscribeBlur = navigation.addListener("blur", () => {
      console.log("ListScreen lost focus");
      // Don't automatically stop player here - let goToFullscreen handle it
    });

    return () => {
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation, forceEmbeddedMode]);

  const fetchChannelData = async () => {
    try {
      const baseUrl = await getItem("baseUrl");
      if (!baseUrl) return;

      const channelData = await parseM3U8ToJSON(baseUrl);
      console.log("Fetched channels:", channelData.length);

      setOriginalChannels(channelData);
      applyFilters(search, selectedLanguage.toString(), channelData);
      setLoading(false);

      // Focus first channel after data loads
      setTimeout(() => {
        if (firstChannelRef.current) {
          firstChannelRef.current.focus();
        }
      }, 100);
    } catch (error) {
      console.error("Error fetching channel data:", error);
      setLoading(false);
    }
  };

  const fetchRecents = async () => {
    try {
      console.log("Fetching recents");
      const oldRecents = await getItem("recents");
      if (oldRecents) {
        const parsed = JSON.parse(oldRecents) as Channel[];
        console.log("Found recents:", parsed.length);
        setRecents([...new Set(parsed)].flat());
      } else {
        console.log("No recents found");
      }
    } catch (error) {
      console.error("Error fetching recents:", error);
    }
  };

  const applyFilters = (
    searchText: string,
    language: string,
    original?: Channel[],
  ) => {
    let filteredChannels = original || originalChannels;

    if (searchText.length) {
      filteredChannels = filteredChannels.filter(item =>
        item.channel_name.toLowerCase().includes(searchText.toLowerCase()),
      );
    }

    if (language && +language !== 0) {
      filteredChannels = filteredChannels.filter(
        item => item.channelLanguageId === +language,
      );
    }

    setChannels(filteredChannels);
    console.log("Filtered channels:", filteredChannels.length);
  };

  const playChannel = async (item: Channel) => {
    console.log("Playing channel:", item.channel_name);

    // Stop current channel first
    stopCurrentChannel();

    // Add to recents immediately
    await addRecent(item);

    const isMobile = isMobileDevice();
    console.log(
      "Channel setup:",
      item.channel_name,
      "isMobile:",
      isMobile,
      "forceEmbedded:",
      forceEmbeddedMode,
    );

    // Check if mobile device or forced embedded mode
    if (isMobile || forceEmbeddedMode) {
      // On mobile or when forced, set the channel to play in the embedded player
      console.log("Setting channel for embedded player");
      // Use a small delay to ensure the previous player is fully stopped
      setTimeout(() => {
        setCurrentPlayingChannel(item);
      }, 50);
    } else {
      // On TV/tablet, navigate to fullscreen player
      console.log("Navigating to fullscreen player");
      navigation.navigate("player", { channel: item });
    }
  };

  const goToFullscreen = (channel: Channel) => {
    console.log("goToFullscreen called with channel:", channel.channel_name);
    // Immediately stop and clear the embedded player to stop bandwidth usage
    setCurrentPlayingChannel(null);
    // Store channel for restart when coming back from fullscreen (mobile functionality)
    lastFullscreenChannelRef.current = channel;
    // Navigate to fullscreen player
    navigation.navigate("player", { channel });
  };

  const stopCurrentChannel = useCallback(() => {
    console.log("Stopping current channel and clearing all refs");
    setCurrentPlayingChannel(null);
    lastFullscreenChannelRef.current = null;
    // Don't modify forceEmbeddedMode here as it's a user preference
  }, []);

  const toggleEmbeddedMode = () => {
    setForceEmbeddedMode(!forceEmbeddedMode);
  };

  const addRecent = async (channel: Channel) => {
    try {
      const oldRecents = await getItem("recents");
      let updatedRecents: Channel[];

      if (oldRecents) {
        let parsed = JSON.parse(oldRecents) as Channel[];
        parsed = parsed.filter(item => item.channel_id !== channel.channel_id);
        updatedRecents = [channel, ...parsed].slice(0, 10);
      } else {
        updatedRecents = [channel];
      }

      setRecents(updatedRecents);
      await setItem("recents", updatedRecents);
    } catch (error) {
      console.error("Error adding recent:", error);
    }
  };

  const handleLanguageSelect = (index: number) => {
    setSelectedLanguage(index);
    applyFilters(search, index.toString());
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    applyFilters(text, selectedLanguage.toString());
  };

  const navigateToHome = () => {
    navigation.navigate("home", { from: "list" });
  };

  const getChannelsByGenre = () => {
    return config.genreMap
      .map(({ key, value }) => {
        const genreChannels = channels.filter(
          item => item.channelCategoryId === +key,
        );
        return {
          key,
          title: value,
          channels: genreChannels,
        };
      })
      .filter(genre => genre.channels.length > 0);
  };

  return {
    // State
    channels,
    recents,
    selectedLanguage,
    search,
    loading,
    headerFocused,
    focusedLanguageIndex,
    currentPlayingChannel,
    forceEmbeddedMode,
    firstChannelRef,

    // Actions
    playChannel,
    goToFullscreen,
    stopCurrentChannel,
    toggleEmbeddedMode,
    handleLanguageSelect,
    handleSearch,
    navigateToHome,
    setHeaderFocused,
    setFocusedLanguageIndex,
    getChannelsByGenre,

    // Config (dynamically updated)
    languages: config.languages,
  };
};

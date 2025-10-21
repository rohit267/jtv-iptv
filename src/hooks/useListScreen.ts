import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const [selectedLanguage, setSelectedLanguage] = useState(0); // Will be set from saved default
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
    loadDefaultLanguage();
  }, []);

  const loadDefaultLanguage = async () => {
    try {
      const savedLanguage = await getItem("defaultLanguage");
      if (savedLanguage) {
        const languageIndex = Number.parseInt(savedLanguage, 10);
        setSelectedLanguage(languageIndex);
        // Apply the default language filter after channels are loaded
        if (originalChannels.length > 0) {
          applyFilters(search, languageIndex.toString(), originalChannels);
        }
      }
    } catch (error) {
      console.error("Error loading default language:", error);
    }
  };

  // Handle route params for fullscreen exit functionality
  useEffect(() => {
    if (route?.params?.shouldRestartPlayer && route?.params?.restartChannel) {
      const channelToRestart = route?.params?.restartChannel;

      // Only restart on mobile devices or when forced embedded mode
      if (isMobileDevice() || forceEmbeddedMode) {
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
      // Check if we have a stored channel from fullscreen and we're on mobile
      if (
        lastFullscreenChannelRef.current &&
        (isMobileDevice() || forceEmbeddedMode)
      ) {
        const channelToRestart = lastFullscreenChannelRef.current;
        lastFullscreenChannelRef.current = null; // Clear the ref

        // Restart the embedded player after a small delay
        setTimeout(() => {
          setCurrentPlayingChannel(channelToRestart);
        }, 100);
      }
    });

    const unsubscribeBlur = navigation.addListener("blur", () => {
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

      setOriginalChannels(channelData);

      // Load default language and apply it
      const savedLanguage = await getItem("defaultLanguage");
      if (savedLanguage) {
        const languageIndex = Number.parseInt(savedLanguage, 10);
        setSelectedLanguage(languageIndex);
        applyFilters(search, languageIndex.toString(), channelData);
      } else {
        applyFilters(search, selectedLanguage.toString(), channelData);
      }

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
      const oldRecents = await getItem("recents");
      if (oldRecents) {
        const parsed = JSON.parse(oldRecents) as Channel[];
        setRecents([...new Set(parsed)].flat());
      }
    } catch (error) {
      console.error("Error fetching recents:", error);
    }
  };

  const applyFilters = useCallback(
    (searchText: string, language: string, original?: Channel[]) => {
      let filteredChannels = original || originalChannels;

      // Early return if no filters
      if (!searchText.length && (!language || +language === 0)) {
        setChannels(filteredChannels);
        return;
      }

      if (searchText.length) {
        const searchLower = searchText.toLowerCase();
        filteredChannels = filteredChannels.filter(item =>
          item.channel_name.toLowerCase().includes(searchLower),
        );
      }

      if (language && +language !== 0) {
        const languageId = +language;
        filteredChannels = filteredChannels.filter(
          item => item.channelLanguageId === languageId,
        );
      }

      setChannels(filteredChannels);
    },
    [originalChannels],
  );

  const playChannel = async (item: Channel) => {
    // Stop current channel first
    stopCurrentChannel();

    // Add to recents immediately
    await addRecent(item);

    const isMobile = isMobileDevice();

    // Check if mobile device or forced embedded mode
    if (isMobile || forceEmbeddedMode) {
      // On mobile or when forced, set the channel to play in the embedded player
      // Use a small delay to ensure the previous player is fully stopped
      setTimeout(() => {
        setCurrentPlayingChannel(item);
      }, 50);
    } else {
      // On TV/tablet, navigate to fullscreen player
      navigation.navigate("player", { channel: item });
    }
  };

  const goToFullscreen = (channel: Channel) => {
    // Immediately stop and clear the embedded player to stop bandwidth usage
    setCurrentPlayingChannel(null);
    // Store channel for restart when coming back from fullscreen (mobile functionality)
    lastFullscreenChannelRef.current = channel;
    // Navigate to fullscreen player
    navigation.navigate("player", { channel });
  };

  const stopCurrentChannel = useCallback(() => {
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

  const handleLanguageSelect = useCallback(
    (index: number) => {
      setSelectedLanguage(index);
      applyFilters(search, index.toString());
    },
    [search, applyFilters],
  );

  const handleSearch = useCallback(
    (text: string) => {
      setSearch(text);
      applyFilters(text, selectedLanguage.toString());
    },
    [selectedLanguage, applyFilters],
  );

  const navigateToHome = useCallback(() => {
    navigation.navigate("home", { from: "list" });
  }, [navigation]);

  const getChannelsByGenre = useMemo(() => {
    if (!channels.length) return [];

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
  }, [channels]);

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

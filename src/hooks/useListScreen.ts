import { useEffect, useRef, useState } from "react";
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
}

export const useListScreen = ({ navigation }: UseListScreenProps) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [originalChannels, setOriginalChannels] = useState<Channel[]>([]);
  const [recents, setRecents] = useState<Channel[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState(1);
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

  useEffect(() => {
    fetchChannelData();
    setTimeout(fetchRecents, 100);
  }, []);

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
    // first remove the previous instance of the channel if it exists
    stopCurrentChannel();
    // wait for a second to ensure state is updated
    await new Promise(resolve =>
      setTimeout(() => {
        resolve(null);
      }, 100),
    );
    await addRecent(item);

    const isMobile = isMobileDevice();
    console.log(
      "Playing channel:",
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
      setCurrentPlayingChannel(item);
    } else {
      // On TV/tablet, navigate to fullscreen player
      console.log("Navigating to fullscreen player");
      navigation.navigate("player", { channel: item });
    }
  };

  const goToFullscreen = (channel: Channel) => {
    console.log("goToFullscreen called with channel:", channel.channel_name);
    // Stop the current embedded player first
    setCurrentPlayingChannel(null);
    // Navigate to fullscreen player
    navigation.navigate("player", { channel });
  };

  const stopCurrentChannel = () => {
    setCurrentPlayingChannel(null);
  };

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

    // Config
    languages: config.languages,
  };
};

import { forwardRef, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Channel, config, getItem, parseM3U8ToJSON, setItem } from "../utils";
export default function ListScreen(props: any) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [originalChannels, setOriginalChannels] = useState<Channel[]>([]);
  const [recents, setRecents] = useState<any[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const firstChannelRef = useRef<any>(null);

  useEffect(() => {
    fetchJson();
    setTimeout(() => {
      fetchRecants();
    });
  }, []);

  async function fetchJson() {
    const baseUrl = await getItem("baseUrl");

    const json = await parseM3U8ToJSON(baseUrl!);
    console.log("json");
    console.log("json done", json.length);
    setOriginalChannels(json);
    applyFilters(search, selectedLanguage.toString(), json);
    setLoading(false);

    // Focus first channel after data loads
    setTimeout(() => {
      if (firstChannelRef.current) {
        firstChannelRef.current.focus();
      }
    }, 100);
  }

  async function fetchRecants() {
    console.log("fetching recants");
    const oldRecants = await getItem("recants");
    if (oldRecants) {
      console.log("old recants", oldRecants.length);
      setRecents([...new Set(JSON.parse(oldRecants))].flat());
    } else {
      console.log("no recants");
    }
  }

  function applyFilters(
    search: string,
    language: string,
    original?: Channel[],
  ) {
    let filteredChannels = original || originalChannels;
    if (search.length) {
      filteredChannels = filteredChannels.filter(item =>
        item.channel_name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (language && +language != 0) {
      filteredChannels = filteredChannels.filter(
        item => item.channelLanguageId == +language,
      );
    }

    setChannels(filteredChannels);
    console.log("set channels", filteredChannels.length);
  }

  async function playChannel(item: Channel) {
    addRecent(item);
    props.navigation.navigate("player", { channel: item });
  }

  async function addRecent(channel: Channel) {
    const oldRecants = await getItem("recants");
    if (oldRecants) {
      let parsed = JSON.parse(oldRecants) as Channel[];
      parsed = parsed.filter(item => item.channel_id != channel.channel_id);
      parsed = [channel, ...parsed].slice(0, 10);
      setRecents(parsed);
      setItem("recants", parsed);
    } else {
      setRecents([channel]);
      setItem("recants", [channel]);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
      <StatusBar barStyle={"light-content"} backgroundColor={"#000"} />
      <ScrollView
        style={{
          backgroundColor: "#000",
          height: "100%",
          width: "100%",
          padding: 15,
        }}
      >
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
            onPress={() =>
              props.navigation.navigate("home", {
                from: "list",
              })
            }
            style={{
              flex: 1,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 22,
                fontWeight: "bold",
                letterSpacing: 1,
              }}
            >
              JioTV Channels
            </Text>
          </TouchableOpacity>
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
              width: 180,
            }}
            placeholder="Search channels..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={text => {
              setSearch(text);
              applyFilters(text, selectedLanguage.toString());
            }}
          />
        </View>
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            marginBottom: 10,
            paddingHorizontal: 10,
          }}
        >
          {config.languages.map((l, i) => (
            <TouchableOpacity
              key={l}
              onPress={() => {
                setSelectedLanguage(i);
                applyFilters(search, i.toString());
              }}
              style={{
                backgroundColor:
                  selectedLanguage == i ? config.styles.accent : "#222",
                padding: 10,
                borderRadius: 8,
                margin: 3,
                borderWidth: 1,
                borderColor:
                  selectedLanguage == i ? config.styles.accent : "#333",
                elevation: 3,
                shadowColor:
                  selectedLanguage == i ? config.styles.accent : "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 3,
                flexBasis: "11%",
                minWidth: 65,
                maxWidth: 85,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: selectedLanguage == i ? "#000" : "#fff",
                  fontSize: 11,
                  fontWeight: selectedLanguage == i ? "bold" : "500",
                  textAlign: "center",
                }}
              >
                {l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {recents.length > 0 && (
          <View
            style={{
              width: "100%",
              height: 150,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 20,
                fontWeight: "bold",
                margin: 8,
                letterSpacing: 0.5,
              }}
            >
              Recents
            </Text>
            <FlatList
              data={recents}
              renderItem={({ item }) => (
                <ChannelCard item={item} playChannel={playChannel} />
              )}
              keyExtractor={item => item.channel_id}
              horizontal={true}
            />
          </View>
        )}
        {config.genreMap.map(({ key, value }) => {
          const genreChannels = channels.filter(
            item => item.channelCategoryId == +key,
          );

          // Only render the genre section if there are channels in this category
          if (genreChannels.length === 0) {
            return null;
          }

          return (
            <View
              key={key}
              style={{
                width: "100%",
                height: 150,
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontSize: 20,
                  fontWeight: "bold",
                  margin: 8,
                  letterSpacing: 0.5,
                }}
              >
                {value}
              </Text>
              <FlatList
                data={genreChannels}
                renderItem={({ item, index }) => {
                  const isFirstChannelOfFirstCategory =
                    key === config.genreMap[0].key && index === 0;
                  return (
                    <ChannelCard
                      item={item}
                      playChannel={playChannel}
                      ref={
                        isFirstChannelOfFirstCategory ? firstChannelRef : null
                      }
                    />
                  );
                }}
                keyExtractor={item => item.channel_id}
                horizontal={true}
              />
            </View>
          );
        })}
        {loading && (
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
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const ChannelCard = forwardRef<
  any,
  {
    item: Channel;
    playChannel: (item: Channel) => void;
  }
>(({ item, playChannel }, ref) => {
  const [focused, setFocused] = useState(false);
  // console.log('Rendering channel card for', item);

  return (
    <TouchableOpacity
      ref={ref}
      onPress={() => playChannel(item)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        backgroundColor: "#222",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: 6,
        borderRadius: 8,
        width: 100,
        height: 85,
        opacity: focused ? 0.95 : 1,
        borderWidth: focused ? 2 : 1,
        borderColor: focused ? config.styles.accent : "#333",
        shadowColor: focused ? config.styles.accent : "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: focused ? 0.3 : 0.2,
        shadowRadius: focused ? 4 : 2,
        elevation: focused ? 6 : 3,
      }}
    >
      <Image
        source={{
          uri: item.logoUrl,
        }}
        style={{
          width: 105,
          height: 85,
          resizeMode: "cover",
          backgroundColor: "rgba(255, 255, 255, 0.5)",
          borderRadius: 8,
        }}
      />
    </TouchableOpacity>
  );
});

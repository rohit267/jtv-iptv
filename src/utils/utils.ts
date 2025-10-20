import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Custom M3U8 parser interfaces
interface M3U8Segment {
  uri: string;
  title?: string;
  duration?: number;
  inf?: string;
  tvgId?: string;
  tvgName?: string;
  tvgLogo?: string;
  tvgLanguage?: string;
  tvgType?: string;
  groupTitle?: string;
}

interface M3U8Manifest {
  segments: M3U8Segment[];
  isLive: boolean;
  targetDuration?: number;
  version?: number;
}

// Dynamic config that can be updated at runtime
let dynamicConfig = {
  styles: {
    accent: "#bd3c33",
    textColor: "#ffffff",
  },
  channelLogoBaseUrl: "https://jiotv.catchup.cdn.jio.com/dare_images/images/",
  playerUrl: "/live/h/{id}.m3u8",
  webviewPlayerUrl: "/player",
  genreMap: [
    {
      key: 0,
      value: "Others", // Default category for uncategorized channels
    },
    {
      key: 10,
      value: "Infotainment",
    },
    {
      key: 6,
      value: "Movies",
    },
    {
      key: 12,
      value: "News",
    },
    {
      key: 8,
      value: "Sports",
    },
    {
      key: 5,
      value: "Entertainment",
    },
    {
      key: 13,
      value: "Music",
    },
    {
      key: 7,
      value: "Kids",
    },
    {
      key: 9,
      value: "Lifestyle",
    },
    {
      key: 15,
      value: "Devotional",
    },
    {
      key: 0x10,
      value: "Business",
    },
    {
      key: 17,
      value: "Educational",
    },
    {
      key: 18,
      value: "Shopping",
    },
    {
      key: 19,
      value: "JioDarshan",
    },
  ],
  languages: [
    "All",
    "English", // Default language moved to top
    "Hindi",
    "Marathi",
    "Punjabi",
    "Urdu",
    "Bengali",
    "Malayalam",
    "Tamil",
    "Gujarati",
    "Odia",
    "Telugu",
    "Bhojpuri",
    "Kannada",
    "Assamese",
    "Nepali",
    "French",
  ],
};

// Export config as a getter to always return current state
export const config = {
  get styles() {
    return dynamicConfig.styles;
  },
  get channelLogoBaseUrl() {
    return dynamicConfig.channelLogoBaseUrl;
  },
  get playerUrl() {
    return dynamicConfig.playerUrl;
  },
  get webviewPlayerUrl() {
    return dynamicConfig.webviewPlayerUrl;
  },
  get genreMap() {
    return dynamicConfig.genreMap;
  },
  get languages() {
    return dynamicConfig.languages;
  },
};

// Function to update config at runtime
export function updateConfig(newConfig: Partial<typeof dynamicConfig>) {
  dynamicConfig = { ...dynamicConfig, ...newConfig };
}

export type Channel = {
  channel_id: string;
  channel_name: string;
  logoUrl: string;
  channelCategoryId: number;
  channelLanguageId: number;
  playUrl: string;
};

export async function setItem(key: string, value: any) {
  //@ts-ignore
  if (typeof value === "object" || typeof value === "array")
    value = JSON.stringify(value);
  return AsyncStorage.setItem(key, value);
}

export async function getItem(key: string) {
  console.log("key", key);
  return AsyncStorage.getItem(key);
}

// Enhanced M3U8/M3U parser function to handle various formats
function parseM3U8Content(content: string): M3U8Manifest {
  const lines = content
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);
  const segments: M3U8Segment[] = [];
  let isLive = true; // Assume live for playlist format
  let targetDuration: number | undefined;
  let version: number | undefined;

  let currentSegment: Partial<M3U8Segment> = {};

  for (const line of lines) {
    if (line.startsWith("#EXT-X-VERSION:")) {
      version = Number.parseInt(line.split(":")[1], 10);
    } else if (line.startsWith("#EXT-X-TARGETDURATION:")) {
      targetDuration = Number.parseInt(line.split(":")[1], 10);
    } else if (line.startsWith("#EXTINF:")) {
      parseExtInfWithTvgInfo(line, currentSegment);
    } else if (!line.startsWith("#") && line.trim()) {
      // This is a stream URL - handle various formats (.m3u8, .m3u, .ts, or any URL)
      const trimmedLine = line.trim();
      if (
        trimmedLine.startsWith("http") ||
        trimmedLine.includes(".m3u8") ||
        trimmedLine.includes(".m3u") ||
        trimmedLine.includes(".ts") ||
        trimmedLine.includes("://")
      ) {
        currentSegment.uri = trimmedLine;

        // Push the completed segment
        if (currentSegment.uri) {
          segments.push({
            uri: currentSegment.uri,
            title: currentSegment.title,
            duration: currentSegment.duration,
            inf: currentSegment.inf,
            tvgId: currentSegment.tvgId,
            tvgName: currentSegment.tvgName,
            tvgLogo: currentSegment.tvgLogo,
            tvgLanguage: currentSegment.tvgLanguage,
            tvgType: currentSegment.tvgType,
            groupTitle: currentSegment.groupTitle,
          });
        }

        // Reset for next segment
        currentSegment = {};
      }
    }
  }

  return {
    segments,
    isLive,
    targetDuration,
    version,
  };
}

// Helper function to extract attribute value using RegExp.exec()
function extractAttribute(line: string, attrName: string): string | undefined {
  const regex1 = new RegExp(
    String.raw`${attrName}=["']?([^"'\s,]+(?:\s+[^"'\s,]+)*)["']?`,
  );
  const regex2 = new RegExp(`${attrName}="([^"]+)"`);

  let match = regex1.exec(line);
  match ??= regex2.exec(line);

  return match ? match[1] : undefined;
}

// Helper function to parse EXTINF line with TVG attributes
function parseExtInfWithTvgInfo(
  line: string,
  currentSegment: Partial<M3U8Segment>,
): void {
  currentSegment.inf = line;

  // Extract duration (first part after EXTINF:)
  const durationRegex = /#EXTINF:([+-]?\d*\.?\d+)/;
  const durationMatch = durationRegex.exec(line);
  if (durationMatch) {
    currentSegment.duration = Number.parseFloat(durationMatch[1]);
  }

  // Extract TVG attributes
  currentSegment.tvgId = extractAttribute(line, "tvg-id") || undefined;
  currentSegment.tvgName = extractAttribute(line, "tvg-name") || undefined;
  currentSegment.tvgLogo = extractAttribute(line, "tvg-logo") || undefined;
  currentSegment.tvgLanguage =
    extractAttribute(line, "tvg-language") || undefined;
  currentSegment.tvgType = extractAttribute(line, "tvg-type") || undefined;
  currentSegment.groupTitle =
    extractAttribute(line, "group-title") || undefined;

  // Extract channel name (after the last comma, more flexible parsing)
  const nameRegex = /,\s*([^,\n]+)\s*$/;
  const nameMatch = nameRegex.exec(line);
  if (nameMatch) {
    currentSegment.title = nameMatch[1].trim();
  } else {
    // Fallback: try to extract from tvg-name or any text after attributes
    const fallbackRegex = /[^,]*,\s*(.+)$/;
    const fallbackMatch = fallbackRegex.exec(line);
    if (fallbackMatch) {
      currentSegment.title = fallbackMatch[1].trim();
    }
  }
}

// Function to parse M3U8 to JSON according to ./config
// Function to parse M3U8 file and extract unique categories and languages
export async function extractCategoriesAndLanguagesFromM3U8(
  m3u8Content: string,
): Promise<{
  categories: string[];
  languages: string[];
}> {
  const manifest = parseM3U8Content(m3u8Content);
  const categoriesSet = new Set<string>();
  const languagesSet = new Set<string>();

  // Extract unique categories and languages from all segments
  if (manifest.segments && manifest.segments.length > 0) {
    for (const segment of manifest.segments) {
      // Extract category from tvg-type or group-title
      const categoryName = segment.tvgType || segment.groupTitle;
      if (categoryName?.trim()) {
        categoriesSet.add(categoryName.trim());
      }

      // Extract language from tvg-language
      const languageName = segment.tvgLanguage;
      if (languageName?.trim()) {
        languagesSet.add(languageName.trim());
      }
    }
  }

  return {
    categories: Array.from(categoriesSet).sort((a, b) => a.localeCompare(b)),
    languages: Array.from(languagesSet).sort((a, b) => a.localeCompare(b)),
  };
}

// Function to update config with new categories and languages and apply them
export function updateConfigWithParsedData(
  categories: string[],
  languages: string[],
  startingCategoryKey: number = 20,
): {
  newGenreMap: Array<{ key: number; value: string }>;
  newLanguages: string[];
} {
  // Create new genre map by merging existing with new categories
  const existingCategories = new Set(
    config.genreMap.map(g => g.value.toLowerCase()),
  );
  const newGenreMap = [...config.genreMap];
  let currentKey = startingCategoryKey;

  for (const category of categories) {
    if (!existingCategories.has(category.toLowerCase())) {
      newGenreMap.push({
        key: currentKey++,
        value: category,
      });
    }
  }

  // Create new languages array by merging existing with new languages
  const existingLanguages = new Set(config.languages.map(l => l.toLowerCase()));
  const newLanguages = [...config.languages];

  for (const language of languages) {
    if (!existingLanguages.has(language.toLowerCase())) {
      newLanguages.push(language);
    }
  }

  // Update the dynamic config
  updateConfig({
    genreMap: newGenreMap,
    languages: newLanguages,
  });

  return {
    newGenreMap,
    newLanguages,
  };
}

// Helper function to get category ID
function getCategoryId(segment: M3U8Segment): number {
  const categoryName = segment.tvgType || segment.groupTitle;
  if (!categoryName) return 0; // Default to 'Others'

  const foundCategory = config.genreMap.find(
    g => g.value.toLowerCase() === categoryName.toLowerCase(),
  );
  return foundCategory ? foundCategory.key : 0;
}

// Helper function to get language ID
function getLanguageId(segment: M3U8Segment): number {
  const languageName = segment.tvgLanguage || "English";
  let languageId = config.languages.findIndex(
    lang => lang.toLowerCase() === languageName.toLowerCase(),
  );

  // If language not found, default to English
  if (languageId <= 0) {
    const englishIndex = config.languages.indexOf("English");
    languageId = englishIndex > 0 ? englishIndex : 1; // Fallback to index 1 if English not found
  }
  return languageId;
}

// Helper function to construct absolute URL
function constructAbsoluteUrl(baseUrl: string, relativeUrl: string): string {
  if (relativeUrl.startsWith("http")) {
    return relativeUrl;
  }

  try {
    const base = new URL(baseUrl);
    const basePath = base.pathname.substring(
      0,
      base.pathname.lastIndexOf("/") + 1,
    );
    return new URL(relativeUrl, base.origin + basePath).href;
  } catch {
    console.warn("Could not construct absolute URL for:", relativeUrl);
    return relativeUrl;
  }
}

// Helper function to create channel from segment
function createChannelFromSegment(
  segment: M3U8Segment,
  index: number,
  baseUrl: string,
): Channel {
  const channelId =
    segment.tvgId ||
    (segment.uri
      ? segment.uri
          .split("/")
          .pop()
          ?.replace(/\.(m3u8?|ts)$/, "")
      : `channel_${index}`);

  const channelName =
    segment.tvgName || segment.title || `Channel ${index + 1}`;
  const categoryId = getCategoryId(segment);
  const languageId = getLanguageId(segment);
  const playUrl = constructAbsoluteUrl(baseUrl, segment.uri);

  return {
    channel_id: channelId || `channel_${index}`,
    channel_name: channelName,
    logoUrl: segment.tvgLogo || `${config.channelLogoBaseUrl}${channelId}.png`,
    channelCategoryId: categoryId,
    channelLanguageId: languageId,
    playUrl: playUrl,
  };
}

export async function parseM3U8ToJSON(m3u8Url: string): Promise<Channel[]> {
  const { data } = await axios.get(m3u8Url, { responseType: "text" });
  console.log("M3U8 data fetched", data.length, "characters");

  const manifest = parseM3U8Content(data);

  // First, extract all categories and languages to update config
  const { categories, languages } = await extractCategoriesAndLanguagesFromM3U8(
    data,
  );
  console.log("Found categories:", categories);
  console.log("Found languages:", languages);

  // Update config with new categories and languages
  updateConfigWithParsedData(categories, languages);

  const channels: Channel[] = [];

  // Parse segments and extract channel information
  if (manifest.segments && manifest.segments.length > 0) {
    for (const [index, segment] of manifest.segments.entries()) {
      channels.push(createChannelFromSegment(segment, index, m3u8Url));
    }
  }

  // If no segments found, treat the URL as a single stream
  if (channels.length === 0) {
    const defaultCategory = 0; // 'Others'
    const defaultLanguage = config.languages.indexOf("English") || 1;

    channels.push({
      channel_id: "single_stream",
      channel_name: "Live Stream",
      logoUrl: `${config.channelLogoBaseUrl}default.png`,
      channelCategoryId: defaultCategory,
      channelLanguageId: defaultLanguage,
      playUrl: m3u8Url,
    });
  }

  console.log("Parsed channels:", channels.length);
  return channels;
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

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

export const config = {
  styles: {
    accent: '#bd3c33',
    textColor: '#ffffff',
  },
  channelLogoBaseUrl: 'https://jiotv.catchup.cdn.jio.com/dare_images/images/',
  playerUrl: '/live/h/{id}.m3u8',
  webviewPlayerUrl: '/player',
  genreMap: [
    {
      key: 10,
      value: 'Infotainment',
    },
    {
      key: 6,
      value: 'Movies',
    },
    {
      key: 12,
      value: 'News',
    },
    {
      key: 8,
      value: 'Sports',
    },
    {
      key: 5,
      value: 'Entertainment',
    },
    {
      key: 13,
      value: 'Music',
    },
    {
      key: 7,
      value: 'Kids',
    },
    {
      key: 9,
      value: 'Lifestyle',
    },
    {
      key: 15,
      value: 'Devotional',
    },
    {
      key: 0x10,
      value: 'Business',
    },
    {
      key: 17,
      value: 'Educational',
    },
    {
      key: 18,
      value: 'Shopping',
    },
    {
      key: 19,
      value: 'JioDarshan',
    },
  ],
  languages: [
    'All',
    'Hindi',
    'Marathi',
    'Punjabi',
    'Urdu',
    'Bengali',
    'English',
    'Malayalam',
    'Tamil',
    'Gujarati',
    'Odia',
    'Telugu',
    'Bhojpuri',
    'Kannada',
    'Assamese',
    'Nepali',
    'French',
  ],
};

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
  if (typeof value === 'object' || typeof value === 'array')
    value = JSON.stringify(value);
  return AsyncStorage.setItem(key, value);
}

export async function getItem(key: string) {
  console.log('key', key);
  return AsyncStorage.getItem(key);
}

// Custom M3U8 parser function
function parseM3U8Content(content: string): M3U8Manifest {
  const lines = content
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  const segments: M3U8Segment[] = [];
  let isLive = true; // Assume live for playlist format
  let targetDuration: number | undefined;
  let version: number | undefined;

  let currentSegment: Partial<M3U8Segment> = {};

  for (const line of lines) {
    if (line.startsWith('#EXT-X-VERSION:')) {
      version = Number.parseInt(line.split(':')[1], 10);
    } else if (line.startsWith('#EXT-X-TARGETDURATION:')) {
      targetDuration = Number.parseInt(line.split(':')[1], 10);
    } else if (line.startsWith('#EXTINF:')) {
      parseExtInfWithTvgInfo(line, currentSegment);
    } else if (!line.startsWith('#') && line.includes('.m3u8')) {
      // This is the stream URL
      currentSegment.uri = line;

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

  return {
    segments,
    isLive,
    targetDuration,
    version,
  };
}

// Helper function to parse EXTINF line with TVG attributes
function parseExtInfWithTvgInfo(
  line: string,
  currentSegment: Partial<M3U8Segment>,
): void {
  currentSegment.inf = line;

  // Extract duration (first part after EXTINF:)
  const durationMatch = line.match(/#EXTINF:([+-]?\d*\.?\d+)/);
  if (durationMatch) {
    currentSegment.duration = Number.parseFloat(durationMatch[1]);
  }

  // Extract tvg-id
  const tvgIdMatch = line.match(/tvg-id="([^"]+)"/);
  if (tvgIdMatch) {
    currentSegment.tvgId = tvgIdMatch[1];
  }

  // Extract tvg-name
  const tvgNameMatch = line.match(/tvg-name="([^"]+)"/);
  if (tvgNameMatch) {
    currentSegment.tvgName = tvgNameMatch[1];
  }

  // Extract tvg-logo
  const tvgLogoMatch = line.match(/tvg-logo="([^"]+)"/);
  if (tvgLogoMatch) {
    currentSegment.tvgLogo = tvgLogoMatch[1];
  }

  // Extract tvg-language
  const tvgLanguageMatch = line.match(/tvg-language="([^"]+)"/);
  if (tvgLanguageMatch) {
    currentSegment.tvgLanguage = tvgLanguageMatch[1];
  }

  // Extract tvg-type
  const tvgTypeMatch = line.match(/tvg-type="([^"]+)"/);
  if (tvgTypeMatch) {
    currentSegment.tvgType = tvgTypeMatch[1];
  }

  // Extract group-title
  const groupTitleMatch = line.match(/group-title="([^"]+)"/);
  if (groupTitleMatch) {
    currentSegment.groupTitle = groupTitleMatch[1];
  }

  // Extract channel name (after the last comma)
  const nameMatch = line.match(/,\s*([^,\n]+)\s*$/);
  if (nameMatch) {
    currentSegment.title = nameMatch[1].trim();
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

// Function to update config with new categories and languages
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

  return {
    newGenreMap,
    newLanguages,
  };
}

export async function parseM3U8ToJSON(m3u8Url: string): Promise<Channel[]> {
  const { data } = await axios.get(m3u8Url, { responseType: 'text' });
  console.log('M3U8 data fetched', data);

  const manifest = parseM3U8Content(data);
  const channels: Channel[] = [];

  // Parse segments and extract channel information
  if (manifest.segments && manifest.segments.length > 0) {
    for (const [index, segment] of manifest.segments.entries()) {
      // Extract channel info from TVG attributes or fallback to defaults
      const channelId =
        segment.tvgId ||
        (segment.uri
          ? segment.uri.split('/').pop()?.replace('.m3u8', '')
          : `channel_${index}`);

      const channelName =
        segment.tvgName || segment.title || `Channel ${index + 1}`;

      // Get category ID from tvg-type or group-title
      const categoryName =
        segment.tvgType || segment.groupTitle || 'Entertainment';
      const categoryId =
        config.genreMap.find(
          g => g.value.toLowerCase() === categoryName.toLowerCase(),
        )?.key ||
        config.genreMap.find(g => g.value === 'Entertainment')?.key ||
        5;

      // Get language ID from tvg-language
      const languageName = segment.tvgLanguage || 'Hindi';
      const languageId = config.languages.findIndex(
        lang => lang.toLowerCase() === languageName.toLowerCase(),
      );
      const finalLanguageId =
        languageId > 0 ? languageId : config.languages.indexOf('Hindi');

      channels.push({
        channel_id: channelId || `channel_${index}`,
        channel_name: channelName,
        logoUrl:
          segment.tvgLogo || `${config.channelLogoBaseUrl}${channelId}.png`,
        channelCategoryId: categoryId,
        channelLanguageId: finalLanguageId,
        playUrl: segment.uri,
      });
    }
  }

  // If no segments, create a single channel from the manifest
  if (channels.length === 0) {
    const defaultCategory =
      config.genreMap.find(g => g.value === 'Entertainment')?.key || 5;
    const defaultLanguage = config.languages.indexOf('Hindi') || 1;

    channels.push({
      channel_id: 'parsed_channel',
      channel_name: 'Parsed Channel',
      logoUrl: `${config.channelLogoBaseUrl}default.png`,
      channelCategoryId: defaultCategory,
      channelLanguageId: defaultLanguage,
      playUrl: m3u8Url,
    });
  }

  return channels;
}

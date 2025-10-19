const fs = require('fs');
const path = require('path');

// Function to parse M3U8 content
function parseM3U8Content(content) {
  const lines = content
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  const segments = [];
  let currentSegment = {};

  for (const line of lines) {
    if (line.startsWith('#EXTINF:')) {
      parseExtInfWithTvgInfo(line, currentSegment);
    } else if (!line.startsWith('#') && line.includes('.m3u8')) {
      // This is the stream URL
      currentSegment.uri = line;

      // Push the completed segment
      if (currentSegment.uri) {
        segments.push({ ...currentSegment });
      }

      // Reset for next segment
      currentSegment = {};
    }
  }

  return { segments };
}

// Helper function to parse EXTINF line with TVG attributes
function parseExtInfWithTvgInfo(line, currentSegment) {
  currentSegment.inf = line;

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

// Function to extract categories and languages
function extractCategoriesAndLanguages(m3u8Content) {
  const manifest = parseM3U8Content(m3u8Content);
  const categoriesSet = new Set();
  const languagesSet = new Set();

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
    totalChannels: manifest.segments.length,
  };
}

// Main function
function main() {
  const playlistPath = path.join(
    process.env.HOME,
    'Downloads',
    'jiotv_playlist.m3u',
  );

  if (!fs.existsSync(playlistPath)) {
    console.error(`❌ Playlist file not found at: ${playlistPath}`);
    console.log(
      'Please make sure the jiotv_playlist.m3u file is in your Downloads folder.',
    );
    process.exit(1);
  }

  try {
    console.log('📺 Parsing JioTV playlist...');
    const content = fs.readFileSync(playlistPath, 'utf8');
    const result = extractCategoriesAndLanguages(content);

    console.log('\n📊 Parsing Results:');
    console.log(`Total channels found: ${result.totalChannels}`);
    console.log(`Unique categories: ${result.categories.length}`);
    console.log(`Unique languages: ${result.languages.length}`);

    console.log('\n📂 Categories found:');
    result.categories.forEach((cat, index) => {
      console.log(`  ${index + 1}. ${cat}`);
    });

    console.log('\n🌍 Languages found:');
    result.languages.forEach((lang, index) => {
      console.log(`  ${index + 1}. ${lang}`);
    });

    // Generate updated config
    const existingCategories = [
      'Infotainment',
      'Movies',
      'News',
      'Sports',
      'Entertainment',
      'Music',
      'Kids',
      'Lifestyle',
      'Devotional',
      'Business',
      'Educational',
      'Shopping',
      'JioDarshan',
    ];

    const existingLanguages = [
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
    ];

    const newCategories = result.categories.filter(
      cat =>
        !existingCategories.some(
          existing => existing.toLowerCase() === cat.toLowerCase(),
        ),
    );

    const newLanguages = result.languages.filter(
      lang =>
        !existingLanguages.some(
          existing => existing.toLowerCase() === lang.toLowerCase(),
        ),
    );

    console.log('\n🆕 New categories to add:');
    if (newCategories.length > 0) {
      newCategories.forEach((cat, index) => {
        console.log(`  ${index + 1}. ${cat}`);
      });
    } else {
      console.log('  None - all categories already exist in config');
    }

    console.log('\n🆕 New languages to add:');
    if (newLanguages.length > 0) {
      newLanguages.forEach((lang, index) => {
        console.log(`  ${index + 1}. ${lang}`);
      });
    } else {
      console.log('  None - all languages already exist in config');
    }

    // Generate config updates
    if (newCategories.length > 0 || newLanguages.length > 0) {
      console.log('\n🔧 Generating config updates...');

      let configUpdate = '\n// Add these to your config.genreMap array:\n';
      let startKey = 20;
      newCategories.forEach(cat => {
        configUpdate += `{\n  key: ${startKey++},\n  value: '${cat}',\n},\n`;
      });

      if (newLanguages.length > 0) {
        configUpdate += '\n// Add these to your config.languages array:\n';
        newLanguages.forEach(lang => {
          configUpdate += `'${lang}',\n`;
        });
      }

      console.log(configUpdate);

      // Save to file
      const outputPath = path.join(__dirname, '..', 'config-updates.txt');
      fs.writeFileSync(outputPath, configUpdate);
      console.log(`\n💾 Config updates saved to: ${outputPath}`);
    }

    console.log('\n✅ Parsing complete!');
  } catch (error) {
    console.error('❌ Error parsing playlist:', error.message);
    process.exit(1);
  }
}

// Run the script
main();

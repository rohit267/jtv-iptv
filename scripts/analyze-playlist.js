const fs = require('fs');
const path = require('path');

// Function to parse M3U8 content (same as before)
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
      currentSegment.uri = line;
      if (currentSegment.uri) {
        segments.push({ ...currentSegment });
      }
      currentSegment = {};
    }
  }

  return { segments };
}

function parseExtInfWithTvgInfo(line, currentSegment) {
  currentSegment.inf = line;

  const tvgIdMatch = line.match(/tvg-id="([^"]+)"/);
  if (tvgIdMatch) currentSegment.tvgId = tvgIdMatch[1];

  const tvgNameMatch = line.match(/tvg-name="([^"]+)"/);
  if (tvgNameMatch) currentSegment.tvgName = tvgNameMatch[1];

  const tvgLogoMatch = line.match(/tvg-logo="([^"]+)"/);
  if (tvgLogoMatch) currentSegment.tvgLogo = tvgLogoMatch[1];

  const tvgLanguageMatch = line.match(/tvg-language="([^"]+)"/);
  if (tvgLanguageMatch) currentSegment.tvgLanguage = tvgLanguageMatch[1];

  const tvgTypeMatch = line.match(/tvg-type="([^"]+)"/);
  if (tvgTypeMatch) currentSegment.tvgType = tvgTypeMatch[1];

  const groupTitleMatch = line.match(/group-title="([^"]+)"/);
  if (groupTitleMatch) currentSegment.groupTitle = groupTitleMatch[1];

  const nameMatch = line.match(/,\s*([^,\n]+)\s*$/);
  if (nameMatch) currentSegment.title = nameMatch[1].trim();
}

// Analyze channel distribution
function analyzeChannelDistribution(m3u8Content) {
  const manifest = parseM3U8Content(m3u8Content);
  const categoryStats = {};
  const languageStats = {};

  for (const segment of manifest.segments) {
    const category = segment.tvgType || segment.groupTitle || 'Uncategorized';
    const language = segment.tvgLanguage || 'Unknown';

    categoryStats[category] = (categoryStats[category] || 0) + 1;
    languageStats[language] = (languageStats[language] || 0) + 1;
  }

  return {
    totalChannels: manifest.segments.length,
    categoryStats,
    languageStats,
    segments: manifest.segments,
  };
}

function main() {
  const playlistPath = path.join(
    process.env.HOME,
    'Downloads',
    'jiotv_playlist.m3u',
  );

  if (!fs.existsSync(playlistPath)) {
    console.error(`❌ Playlist file not found at: ${playlistPath}`);
    process.exit(1);
  }

  try {
    console.log('📊 Analyzing JioTV playlist distribution...\n');
    const content = fs.readFileSync(playlistPath, 'utf8');
    const analysis = analyzeChannelDistribution(content);

    console.log(`📺 Total channels: ${analysis.totalChannels}\n`);

    console.log('📂 Category Distribution:');
    const sortedCategories = Object.entries(analysis.categoryStats).sort(
      ([, a], [, b]) => b - a,
    );

    for (const [category, count] of sortedCategories) {
      const percentage = ((count / analysis.totalChannels) * 100).toFixed(1);
      console.log(`  ${category}: ${count} channels (${percentage}%)`);
    }

    console.log('\n🌍 Language Distribution:');
    const sortedLanguages = Object.entries(analysis.languageStats).sort(
      ([, a], [, b]) => b - a,
    );

    for (const [language, count] of sortedLanguages) {
      const percentage = ((count / analysis.totalChannels) * 100).toFixed(1);
      console.log(`  ${language}: ${count} channels (${percentage}%)`);
    }

    // Find channels with interesting attributes
    console.log('\n🔍 Sample Channel Analysis:');
    const sampleChannels = analysis.segments.slice(0, 5);
    for (const channel of sampleChannels) {
      console.log(`\nChannel: ${channel.title || channel.tvgName}`);
      console.log(`  ID: ${channel.tvgId || 'N/A'}`);
      console.log(
        `  Category: ${channel.tvgType || channel.groupTitle || 'N/A'}`,
      );
      console.log(`  Language: ${channel.tvgLanguage || 'N/A'}`);
      console.log(`  Logo: ${channel.tvgLogo ? 'Yes' : 'No'}`);
    }

    // Generate summary report
    const report = {
      summary: {
        totalChannels: analysis.totalChannels,
        categoriesCount: Object.keys(analysis.categoryStats).length,
        languagesCount: Object.keys(analysis.languageStats).length,
      },
      topCategories: sortedCategories.slice(0, 5),
      topLanguages: sortedLanguages.slice(0, 5),
      recommendations: [],
    };

    // Add recommendations
    if (analysis.categoryStats['Entertainment'] > 100) {
      report.recommendations.push(
        'Consider subcategorizing Entertainment channels',
      );
    }
    if (analysis.languageStats['Hindi'] > 200) {
      report.recommendations.push(
        'Hindi has many channels - consider regional subcategories',
      );
    }

    console.log('\n📋 Recommendations:');
    for (const rec of report.recommendations) {
      console.log(`  • ${rec}`);
    }

    // Save detailed report
    const reportPath = path.join(__dirname, '..', 'playlist-analysis.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Detailed analysis saved to: ${reportPath}`);

    console.log('\n✅ Analysis complete!');
  } catch (error) {
    console.error('❌ Error analyzing playlist:', error.message);
    process.exit(1);
  }
}

main();

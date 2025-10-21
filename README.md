# JTV IPTV Player

A modern, feature-rich IPTV player built with React Native for Android TV and mobile devices. JTV supports M3U/M3U8 playlists with advanced channel management, multi-language support, and a TV-optimized interface.

## 🚀 Features

### Core Functionality

- **M3U/M3U8 Playlist Support**: Load IPTV channels from any M3U/M3U8 playlist URL
- **Multi-Platform**: Optimized for both Android TV and mobile devices
- **Video Streaming**: High-quality video playback with react-native-video
- **Playlist Management**: Save, organize, and manage multiple playlists
- **Channel Categorization**: Automatic categorization based on playlist metadata

### Advanced Features

- **Multi-Language Support**: Supports 16+ languages including English, Hindi, Tamil, Telugu, and more
- **Smart Filtering**: Filter channels by language and category
- **TV Remote Control**: Full Android TV remote support with focus management
- **Landscape Mode**: Automatic orientation handling for optimal viewing
- **Persistent Storage**: Automatically saves playlists and preferences
- **Toast Notifications**: User-friendly feedback for all actions

### Channel Categories

- Entertainment
- Movies
- News
- Sports
- Music
- Kids
- Lifestyle
- Devotional
- Business
- Educational
- Shopping
- Infotainment
- And more...

## 📱 Screenshots

<div align="center">

### Home Screen

<img src="assets/screenshots/Screenshot_1761027340.png" width="300" alt="Home Screen - URL Input">
<img src="assets/screenshots/Screenshot_1761027344.png" width="300" alt="Home Screen - Playlist Management">

_Clean, TV-optimized interface with default language selector, playlist management, and easy URL input_

### Channel List

<img src="assets/screenshots/Screenshot_1761027349.png" width="300" alt="Channel List View">
<img src="assets/screenshots/Screenshot_1761027360.png" width="300" alt="Channel Grid with Categories">

_Grid layout optimized for TV navigation with channel logos, language filtering, and smooth scrolling_

### Video Player

<img src="assets/screenshots/Screenshot_1761027367.png" width="300" alt="Video Player Interface">
<img src="assets/screenshots/Screenshot_1761027372.png" width="300" alt="Video Player Controls">

_Full-screen playback with landscape orientation, hardware controls, and seamless channel switching_

</div>

## 🛠️ Technical Stack

- **Framework**: React Native with React Native TVOS
- **Navigation**: React Navigation 7
- **Video Player**: react-native-video
- **Storage**: AsyncStorage for data persistence
- **State Management**: React Hooks
- **UI Components**: Custom TV-optimized components
- **Language**: TypeScript

## 📋 Requirements

- **Node.js**: >= 20.0.0
- **React Native**: 0.82+
- **Android**: API Level 21+ (Android 5.0+)
- **Android TV**: API Level 21+ (Android TV 5.0+)

## 🚀 Installation & Setup

### Prerequisites

Make sure you have completed the [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) before proceeding.

```bash
# Install Node.js (version 22 or higher)
# Install Android Studio and Android SDK
# Install React Native CLI
npm install -g pnpm
npm install -g react-native-cli
```

### Clone and Install

````bash
# Clone the repository
git clone <repository-url>
cd jiotvnew

# Install dependencies
pnpm install
```bash
# For regular Android devices
pnpm android

# For Android TV devices
pnpm run build:tv
pnpm run install:android
````

### iOS Setup (if applicable)

```bash
cd ios
pod install
cd ..
npm run ios
```

## 🎮 Usage

### Adding Playlists

1. Launch the app
2. Enter your M3U/M3U8 playlist URL
3. Select your preferred default language
4. Tap "Connect & Save" to load channels

### Managing Playlists

- **View Saved Playlists**: Tap "Manage Playlists" on the home screen
- **Delete Playlists**: Use the delete button on individual playlists
- **Clear All Data**: Use "Clear All Data" to reset the app

### Watching Channels

1. Select a playlist from your saved playlists
2. Use language filters to find channels in your preferred language
3. Browse channels by category
4. Tap any channel to start playback
5. Use TV remote or device controls for navigation

### TV Navigation

- **D-Pad**: Navigate through channels and UI elements
- **Select/OK**: Play selected channel or confirm actions
- **Back**: Return to previous screen or exit fullscreen
- **Menu**: Access additional options (where available)

## 🔧 Configuration

### Supported Languages

The app supports automatic language detection from M3U8 playlists and includes:

- English, Hindi, Marathi, Punjabi, Urdu
- Bengali, Malayalam, Tamil, Gujarati, Odia
- Telugu, Bhojpuri, Kannada, Assamese
- Nepali, French

### Custom Categories

Categories are automatically detected from playlist metadata but can include:

- Entertainment, Movies, News, Sports
- Music, Kids, Lifestyle, Devotional
- Business, Educational, Shopping
- And custom categories from your playlists

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Styled UI components
│   └── layout/         # Layout components
├── hooks/              # Custom React hooks
├── screens/            # Screen components
│   ├── HomeScreen.tsx  # Main playlist management
│   ├── ListScreen.tsx  # Channel list and filtering
│   └── PlayerScreen.tsx # Video player
├── services/           # Business logic services
│   ├── PlaylistManager.ts # Playlist CRUD operations
│   └── StorageService.ts  # Data persistence
└── utils/              # Utility functions and configuration
```

## 🛠️ Build Commands

```bash
# Development
npm start                # Start Metro bundler
npm run android         # Run on Android device/emulator
npm run ios            # Run on iOS device/simulator

# Production
npm run build:android   # Build Android APK
npm run build:tv       # Build Android TV APK
npm run install:android # Install release APK
```

## 📝 API Reference

### PlaylistManager

- `getSavedPlaylists()`: Retrieve all saved playlists
- `savePlaylist(url, name?)`: Save a new playlist
- `deletePlaylist(id)`: Remove a playlist
- `clearAllPlaylists()`: Clear all saved data

### M3U8 Parser

- `parseM3U8ToJSON(url)`: Parse M3U8 playlist to channel objects
- `extractCategoriesAndLanguagesFromM3U8()`: Extract metadata
- `updateConfigWithParsedData()`: Update app configuration

## 🐛 Troubleshooting

### Common Issues

**Playlist not loading**

- Verify the M3U8 URL is accessible
- Check internet connection
- Ensure URL returns valid M3U8 content

**Video not playing**

- Verify stream URLs are accessible
- Check if streams require authentication
- Try different channels from the same playlist

**TV navigation issues**

- Ensure you're using an Android TV device
- Check that focus indicators are visible
- Use D-pad navigation instead of touch

**App crashes on startup**

- Clear app data and cache
- Reinstall the application
- Check device compatibility

# Troubleshooting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React Native community for excellent libraries
- React Native TVOS for Android TV support
- Contributors and testers who helped improve the app

## 📞 Support

For support, please:

1. Check the troubleshooting section above
2. Search existing issues in the repository
3. Create a new issue with detailed information
4. Include device information and steps to reproduce

---

**JTV IPTV Player** - Your gateway to seamless IPTV streaming on Android TV and mobile devices.

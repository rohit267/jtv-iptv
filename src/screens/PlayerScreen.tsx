import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import Orientation from 'react-native-orientation-fixed';
import Icon from 'react-native-vector-icons/Ionicons';
import Video, {
  AudioTrack,
  SelectedTrack,
  SelectedTrackType,
  VideoRef,
} from 'react-native-video';

export default function PlayerScreen(props: any) {
  const { channel } = props.route.params;
  const videoRef = useRef<VideoRef>(null);
  const [resolution, setResolution] = useState({ width: 1920, height: 1080 });
  const [selectedAudioTrack, setSelectedAudioTrack] = useState<
    SelectedTrack | undefined
  >(undefined);
  const orientation = Orientation.getInitialOrientation();

  useEffect(() => {
    console.log('channel', channel);
    Orientation.lockToLandscape();
    getResolutionInfo();

    return () => {
      if (orientation === 'PORTRAIT') {
        Orientation.lockToPortrait();
      }
    };
  }, []);

  async function getResolutionInfo() {
    try {
      if (channel.playUrl) {
        const m3u8 = await fetch(channel.playUrl);
        const m3u8Text = await m3u8.text();
        const resArr = m3u8Text
          .split(',')
          .filter((item: string) => item.includes('RESOLUTION'))
          .map((item: string) => item.replace('RESOLUTION=', ''))
          .sort(
            (a: string, b: string) =>
              Number.parseInt(a.split('x')[0]) -
              Number.parseInt(b.split('x')[0]),
          );
        const maxRes = {
          width: Number.parseInt(resArr.at(-1)?.split('x')[0] || '1920'),
          height: Number.parseInt(resArr.at(-1)?.split('x')[1] || '1080'),
        };
        setResolution(maxRes);
      }
    } catch (error) {
      console.log('Error getting resolution info:', error);
      // Keep default resolution if there's an error
    }
  }

  const onAudioTracks = (data: { audioTracks: AudioTrack[] }) => {
    console.log('Available audio tracks:', data.audioTracks);

    // Automatically select Hindi audio track if available
    selectHindiAudioTrack(data.audioTracks);
  };

  const selectHindiAudioTrack = (tracks: AudioTrack[]) => {
    if (!tracks || tracks.length === 0) return;

    // Look for Hindi audio track (case-insensitive)
    const hindiTrack = tracks.find(
      track =>
        track.language?.toLowerCase().includes('hindi') ||
        track.language?.toLowerCase().includes('hin') ||
        track.title?.toLowerCase().includes('hindi'),
    );

    if (hindiTrack) {
      console.log('Hindi audio track found, selecting:', hindiTrack);
      const selectedTrack: SelectedTrack = {
        type: SelectedTrackType.LANGUAGE,
        value: hindiTrack.language || 'hindi',
      };
      setSelectedAudioTrack(selectedTrack);
    } else {
      console.log('Hindi audio track not found, using default');
      // If no Hindi track found, use the first available track
      if (tracks.length > 0) {
        const defaultTrack: SelectedTrack = {
          type: SelectedTrackType.INDEX,
          value: 0,
        };
        setSelectedAudioTrack(defaultTrack);
      }
    }
  };

  return (
    <View
      style={{
        width: '100%',
        height: '100%',
        flex: 1,
        backgroundColor: 'black',
      }}
    >
      <TouchableOpacity>
        <Icon
          style={{
            position: 'absolute',
            top: 5,
            left: 5,
          }}
          onPress={() => props.navigation.navigate('list')}
          name="arrow-back"
          color={'white'}
          size={24}
        />
      </TouchableOpacity>
      <Video
        source={{
          uri: channel.playUrl,
        }}
        ref={videoRef}
        controls={true}
        resizeMode={'stretch'}
        onBlur={() => {
          props.navigation.navigate('list');
        }}
        fullscreen={true}
        // Using playback configuration instead of deprecated bufferConfig
        progressUpdateInterval={1000}
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch={'ignore'}
        onAudioTracks={onAudioTracks}
        selectedAudioTrack={selectedAudioTrack}
        style={{
          width: resolution.width,
          height: resolution.height,
          aspectRatio: 16 / 9,
          marginLeft: 'auto',
          marginRight: 'auto',
          backgroundColor: 'black',
          flex: 1,
        }}
      />
    </View>
  );
}

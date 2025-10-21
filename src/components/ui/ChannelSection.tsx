import React from "react";
import { FlatList, Text, View, ViewStyle } from "react-native";
import { Channel } from "../../utils/utils";
import { ChannelCard } from "./ChannelCard";

interface ChannelSectionProps {
  title: string;
  channels: Channel[];
  onChannelPress: (channel: Channel) => void;
  containerStyle?: ViewStyle;
  firstChannelRef?: React.RefObject<any>;
  isFirstSection?: boolean;
}

export const ChannelSection: React.FC<ChannelSectionProps> = React.memo(
  ({
    title,
    channels,
    onChannelPress,
    containerStyle,
    firstChannelRef,
    isFirstSection = false,
  }) => {
    const renderChannelCard = React.useCallback(
      ({ item, index }: { item: Channel; index: number }) => {
        const isFirstChannelOfFirstSection = isFirstSection && index === 0;

        return (
          <ChannelCard
            item={item}
            onPress={onChannelPress}
            ref={isFirstChannelOfFirstSection ? firstChannelRef : null}
          />
        );
      },
      [isFirstSection, firstChannelRef, onChannelPress],
    );

    const keyExtractor = React.useCallback(
      (item: Channel) => item.channel_id,
      [],
    );

    const getItemLayout = React.useCallback(
      (_data: any, index: number) => ({
        length: 112, // Approximate width including margin
        offset: 112 * index,
        index,
      }),
      [],
    );

    if (channels.length === 0) {
      return null;
    }

    return (
      <View
        style={[
          {
            width: "100%",
            height: 150,
          },
          containerStyle,
        ]}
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
          {title}
        </Text>
        <FlatList
          data={channels}
          renderItem={renderChannelCard}
          keyExtractor={keyExtractor}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={6}
          windowSize={10}
          getItemLayout={getItemLayout}
        />
      </View>
    );
  },
);

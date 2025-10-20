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

export const ChannelSection: React.FC<ChannelSectionProps> = ({
  title,
  channels,
  onChannelPress,
  containerStyle,
  firstChannelRef,
  isFirstSection = false,
}) => {
  if (channels.length === 0) {
    return null;
  }

  const renderChannelCard = ({
    item,
    index,
  }: {
    item: Channel;
    index: number;
  }) => {
    const isFirstChannelOfFirstSection = isFirstSection && index === 0;

    return (
      <ChannelCard
        item={item}
        onPress={onChannelPress}
        ref={isFirstChannelOfFirstSection ? firstChannelRef : null}
      />
    );
  };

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
        keyExtractor={item => item.channel_id}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

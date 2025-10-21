import React, { forwardRef, useState } from "react";
import { Image, TouchableOpacity, ViewStyle } from "react-native";
import { Channel, config } from "../../utils/utils";

interface ChannelCardProps {
  item: Channel;
  onPress: (item: Channel) => void;
  style?: ViewStyle;
}

export const ChannelCard = React.memo(
  forwardRef<any, ChannelCardProps>(({ item, onPress, style }, ref) => {
    const [focused, setFocused] = useState(false);

    const handlePress = React.useCallback(() => {
      onPress(item);
    }, [onPress, item]);

    const handleFocus = React.useCallback(() => {
      setFocused(true);
    }, []);

    const handleBlur = React.useCallback(() => {
      setFocused(false);
    }, []);

    const cardStyle: ViewStyle = React.useMemo(
      () => ({
        backgroundColor: focused ? "#333" : "#222",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: 6,
        borderRadius: 8,
        width: focused ? 105 : 100,
        height: focused ? 90 : 85,
        opacity: focused ? 1 : 0.9,
        borderWidth: focused ? 3 : 1,
        borderColor: focused ? config.styles.accent : "#333",
        shadowColor: focused ? config.styles.accent : "#000",
        shadowOffset: {
          width: 0,
          height: focused ? 4 : 2,
        },
        shadowOpacity: focused ? 0.5 : 0.2,
        shadowRadius: focused ? 8 : 2,
        elevation: focused ? 10 : 3,
        transform: [{ scale: focused ? 1.1 : 1 }],
        ...style,
      }),
      [focused, style],
    );

    const imageStyle = React.useMemo(
      () => ({
        width: "90%" as const,
        height: "90%" as const,
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 6,
      }),
      [],
    );

    return (
      <TouchableOpacity
        ref={ref}
        onPress={handlePress}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={cardStyle}
      >
        <Image
          source={{ uri: item.logoUrl }}
          style={imageStyle}
          resizeMode="contain"
          fadeDuration={200}
        />
      </TouchableOpacity>
    );
  }),
);

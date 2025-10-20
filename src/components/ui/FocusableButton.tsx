import React, { useState } from "react";
import { Text, TextStyle, TouchableOpacity, ViewStyle } from "react-native";
import { config } from "../../utils/utils";

interface FocusableButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const FocusableButton: React.FC<FocusableButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const [focused, setFocused] = useState(false);

  const isPrimary = variant === "primary";

  const getHeight = () => {
    if (focused) {
      return isPrimary ? 70 : 55;
    }
    return isPrimary ? 60 : 50;
  };

  const getBorderWidth = () => {
    if (focused) return 3;
    return isPrimary ? 0 : 1;
  };

  const getBorderColor = () => {
    if (focused) {
      return isPrimary ? "#fff" : config.styles.accent;
    }
    return isPrimary ? "transparent" : "#555";
  };

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      width: "100%",
      height: getHeight(),
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 12,
      marginBottom: isPrimary ? 20 : 0,
      transform: [{ scale: focused ? 1.05 : 1 }],
      borderWidth: getBorderWidth(),
      borderColor: getBorderColor(),
      backgroundColor: isPrimary ? config.styles.accent : "transparent",
      ...style,
    };

    if (isPrimary) {
      baseStyle.elevation = 8;
      baseStyle.shadowColor = config.styles.accent;
      baseStyle.shadowOffset = { width: 0, height: 4 };
      baseStyle.shadowOpacity = 0.4;
      baseStyle.shadowRadius = 8;
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    let baseColor = "#888";
    if (isPrimary) {
      baseColor = "#000";
    } else if (focused) {
      baseColor = config.styles.accent;
    }

    const fontSize = isPrimary ? 18 : 14;
    const fontWeight = isPrimary ? "bold" : "500";
    const letterSpacing = isPrimary ? 1 : 0.5;

    return {
      color: baseColor,
      fontSize,
      fontWeight,
      textTransform: "uppercase",
      letterSpacing,
      ...textStyle,
    };
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={onPress}
      disabled={disabled || loading}
    >
      <Text style={getTextStyle()}>{loading ? "Loading..." : title}</Text>
    </TouchableOpacity>
  );
};

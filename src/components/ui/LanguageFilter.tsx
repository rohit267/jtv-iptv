import React from "react";
import {
  FlatList,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { config } from "../../utils/utils";

interface LanguageFilterProps {
  languages: string[];
  selectedLanguage: number;
  onLanguageSelect: (index: number) => void;
  focusedLanguageIndex: number | null;
  onFocusChange: (index: number | null) => void;
  containerStyle?: ViewStyle;
}

export const LanguageFilter: React.FC<LanguageFilterProps> = ({
  languages,
  selectedLanguage,
  onLanguageSelect,
  focusedLanguageIndex,
  onFocusChange,
  containerStyle,
}) => {
  const renderLanguageButton = ({
    item,
    index,
  }: {
    item: string;
    index: number;
  }) => {
    const isSelected = selectedLanguage === index;
    const isFocused = focusedLanguageIndex === index;

    let borderColor = "#333";
    if (isFocused) {
      borderColor = "#fff";
    } else if (isSelected) {
      borderColor = config.styles.accent;
    }

    return (
      <TouchableOpacity
        onPress={() => onLanguageSelect(index)}
        onFocus={() => onFocusChange(index)}
        onBlur={() => onFocusChange(null)}
        style={{
          backgroundColor: isSelected ? config.styles.accent : "#222",
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 8,
          marginRight: 8,
          borderWidth: isFocused ? 3 : 1,
          borderColor: borderColor,
          elevation: isFocused ? 6 : 3,
          shadowColor: isSelected ? config.styles.accent : "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isFocused ? 0.4 : 0.2,
          shadowRadius: isFocused ? 6 : 3,
          minWidth: 80,
          minHeight: 36,
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale: isFocused ? 1.05 : 1 }],
        }}
      >
        <Text
          style={{
            color: isSelected ? "#000" : "#fff",
            fontSize: 13,
            fontWeight: isSelected ? "bold" : "500",
            textAlign: "center",
            flexShrink: 1,
          }}
          numberOfLines={1}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.8}
        >
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        {
          width: "100%",
          height: 70,
          marginBottom: 15,
        },
        containerStyle,
      ]}
    >
      <Text
        style={{
          color: "#fff",
          fontSize: 18,
          fontWeight: "bold",
          marginLeft: 8,
          marginBottom: 8,
          letterSpacing: 0.5,
        }}
      >
        Languages
      </Text>
      <FlatList
        data={languages}
        renderItem={renderLanguageButton}
        keyExtractor={(item, index) => `${item}-${index}`}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 8 }}
      />
    </View>
  );
};

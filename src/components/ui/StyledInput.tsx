import React from "react";
import { Text, TextInput, TextStyle, View, ViewStyle } from "react-native";
import { config } from "../../utils/utils";

interface StyledInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "go" | "next" | "search" | "send";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  multiline?: boolean;
  inputRef?: React.RefObject<TextInput | null>;
}

export const StyledInput: React.FC<StyledInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  containerStyle,
  inputStyle,
  labelStyle,
  onSubmitEditing,
  returnKeyType = "done",
  autoCapitalize = "none",
  autoCorrect = false,
  multiline = false,
  inputRef,
}) => {
  return (
    <View style={[{ width: "100%" }, containerStyle]}>
      <Text
        style={[
          {
            color: "#ccc",
            fontSize: 14,
            marginBottom: 10,
            textAlign: "left",
            textTransform: "uppercase",
            letterSpacing: 1,
          },
          labelStyle,
        ]}
      >
        {label}
      </Text>

      <TextInput
        style={[
          {
            width: "100%",
            height: 60,
            borderColor: config.styles.accent,
            borderWidth: 2,
            borderRadius: 12,
            color: "#fff",
            paddingHorizontal: 20,
            backgroundColor: "#222",
            fontSize: 16,
            marginBottom: 25,
            elevation: 8,
            shadowColor: config.styles.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 6,
          },
          inputStyle,
        ]}
        value={value}
        onChangeText={onChangeText}
        ref={inputRef}
        placeholder={placeholder}
        placeholderTextColor="#666"
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        multiline={multiline}
      />
    </View>
  );
};

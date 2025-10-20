import React from "react";
import { HomeLayout } from "../components/layout/HomeLayout";
import { FocusableButton } from "../components/ui/FocusableButton";
import { StyledInput } from "../components/ui/StyledInput";
import { useHomeScreen } from "../hooks/useHomeScreen";

interface HomeScreenProps {
  readonly navigation: any;
  readonly route: {
    readonly params?: Record<string, any>;
  };
}

export default function HomeScreen({ navigation, route }: HomeScreenProps) {
  const { url, setUrl, loading, handleConnect, handleClearStorage } =
    useHomeScreen({
      navigation,
      params: route.params,
    });

  return (
    <HomeLayout>
      <StyledInput
        label="Server URL"
        value={url}
        onChangeText={setUrl}
        placeholder="Enter M3U8 playlist URL"
        onSubmitEditing={handleConnect}
        returnKeyType="go"
      />

      <FocusableButton
        title={loading ? "Connecting..." : "Connect"}
        onPress={handleConnect}
        variant="primary"
        loading={loading}
        disabled={loading}
      />

      <FocusableButton
        title="Clear All Data"
        onPress={handleClearStorage}
        variant="secondary"
      />
    </HomeLayout>
  );
}

import { StatusBar, View } from 'react-native';

export default function BaseScreen(props: any) {
  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle={'dark-content'} />
      <View
        style={{
          flex: 1,
          backgroundColor: '#fff',
        }}
      >
        {props.children}
      </View>
    </View>
  );
}

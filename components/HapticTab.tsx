import * as Haptics from "expo-haptics";
import { Pressable, GestureResponderEvent } from "react-native";

interface HapticTabProps {
  onPress?: (e: GestureResponderEvent) => void;
  onPressIn?: (e: GestureResponderEvent) => void;
  children?: React.ReactNode;
  style?: any;
  accessibilityState?: any;
  accessibilityLabel?: string;
  testID?: string;
}

export function HapticTab(props: HapticTabProps) {
  return (
    <Pressable
      {...props}
      onPressIn={(ev) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        props.onPressIn?.(ev);
      }}
    />
  );
}

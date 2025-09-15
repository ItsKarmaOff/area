import "../global.css";
import { StyleSheet, Text } from "react-native";

export default function RootLayout() {
  return <Text className="text-xl font-bold text-white-500">Test</Text>;
}

const styles = StyleSheet.create({
  titleContainer: {
    fontSize: 50,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
});

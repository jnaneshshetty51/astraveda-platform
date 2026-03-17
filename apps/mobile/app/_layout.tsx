import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#05060a" },
        headerTintColor: "#e8ecf2",
        contentStyle: { backgroundColor: "#05060a" },
      }}
    />
  );
}


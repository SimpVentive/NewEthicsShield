import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { fontSize, fontWeight, spacing } from "@/theme";

export default function NotFoundScreen() {
  const { theme } = useTheme();

  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.foreground,
              fontWeight: fontWeight.bold,
            },
          ]}
        >
          This screen doesn&apos;t exist.
        </Text>

        <Link href="/" style={styles.link}>
          <Text
            style={[
              styles.linkText,
              { color: theme.colors.primary },
            ]}
          >
            Go to home screen!
          </Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
  },
  link: {
    marginTop: spacing.md,
    paddingVertical: spacing.md,
  },
  linkText: {
    fontSize: fontSize.base,
  },
});

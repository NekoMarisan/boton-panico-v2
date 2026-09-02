import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "../styles/colors";
import { fonts, spacing } from "../styles/theme";

export default function Header({ title, back = false }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.safe, { paddingTop: insets.top }]}>
      <View style={styles.container}>
        {/* LADO IZQUIERDO */}
        <View style={styles.side}>
          {back && (
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
              hitSlop={8}
            >
              <MaterialIcons name="arrow-back" size={24} color="#fff" />
            </Pressable>
          )}
        </View>

        {/* TÍTULO */}
        <Text
          allowFontScaling={false}
          style={styles.title}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>

        {/* LADO DERECHO (spacer, mismo ancho que el izquierdo) */}
        <View style={styles.side} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.primary,
    width: "100%",
  },
  container: {
    width: "100%",
    height: 58,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  side: {
    width: 32,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  backButton: {
    // ya no necesita position: absolute
  },
  title: {
    flex: 1,
    textAlign: "center",
    color: "#fff",
    fontSize: fonts.subtitle,
    fontFamily: "PoppinsBold",
  },
});
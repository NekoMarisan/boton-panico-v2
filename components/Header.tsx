import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcons } from "@expo/vector-icons";

import { useRouter } from "expo-router";

import { colors } from "../styles/colors";
import { fonts, spacing } from "../styles/theme";

export default function Header({ title, back = false }: any) {
  const router = useRouter();
  // ✅ Obtener el inset real del dispositivo (notch, cámara, etc.)
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.safe,
        // ✅ Aplicar padding dinámico según el notch real del dispositivo
        { paddingTop: insets.top },
      ]}
    >
      <View style={[styles.container, back && { paddingLeft: 48 }]}>
        {/* BOTÓN ATRÁS */}
        {back && (
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={8}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </Pressable>
        )}

        {/* TÍTULO */}
        <Text allowFontScaling={false} style={styles.title} numberOfLines={1}>
          {title}
        </Text>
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
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },

  backButton: {
    position: "absolute",
    left: 15,
    zIndex: 10,
  },

  title: {
    color: "#fff",
    fontSize: fonts.subtitle,
    fontFamily: "PoppinsBold",
  },
});

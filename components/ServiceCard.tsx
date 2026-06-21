import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { MaterialIcons } from "@expo/vector-icons";

export default function ServiceCard({
  icon,
  title,
  subtitle,
  onPress,
  telefono,
}: any) {
  // ✅ Si tiene teléfono, abre el marcador; si no, ejecuta onPress
  const handlePress = () => {
    if (telefono) {
      Linking.openURL(`tel:${telefono}`);
    } else if (onPress) {
      onPress();
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={handlePress}
    >
      {/* ICONO */}
      <View style={styles.iconContainer}>
        <MaterialIcons name={icon} size={32} color="#d32f2f" />
      </View>

      {/* TÍTULO */}
      <Text style={styles.title} allowFontScaling={false} numberOfLines={2}>
        {title}
      </Text>

      {/* SUBTÍTULO */}
      <Text style={styles.subtitle} allowFontScaling={false} numberOfLines={2}>
        {subtitle}
      </Text>

      {/* ✅ Mostrar número si existe */}
      {telefono && (
        <Text style={styles.telefono} allowFontScaling={false}>
          {telefono}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "90%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  cardPressed: {
    backgroundColor: "#f5f5f5",
    transform: [{ scale: 0.97 }],
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#fff1f1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  title: {
    fontSize: 14,
    color: "#111",
    marginTop: 2,
    textAlign: "center",
    fontFamily: "PoppinsBold",
  },

  subtitle: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
    marginTop: 2,
    lineHeight: 16,
    fontFamily: "Poppins",
  },

  telefono: {
    marginTop: 6,
    fontSize: 13,
    color: "#d32f2f",
    fontFamily: "PoppinsBold",
  },
});

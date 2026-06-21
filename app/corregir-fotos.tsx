import {
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useState } from "react";

import { router, useLocalSearchParams } from "expo-router";

import { decode } from "base64-arraybuffer";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";

import { MaterialIcons } from "@expo/vector-icons";

import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "../services/supabase";

import { colors } from "../styles/colors";
import { fonts, radius, spacing } from "../styles/theme";

const ESTADO_NO_VERIFICADO = 1;

export default function CorregirFotos() {
  const params = useLocalSearchParams();
  const idUsuario =
    typeof params.id_usuario === "string" ? params.id_usuario : "";
  const motivo = typeof params.motivo === "string" ? params.motivo : "";

  const [fotoCI, setFotoCI] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // ── TOMAR FOTO DE CARNET ───────────────────────────────────────────────────
  const tomarFotoCI = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso requerido", "Necesitamos acceso a la cámara");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) setFotoCI(result.assets[0].uri);
  };

  // ── TOMAR SELFIE ───────────────────────────────────────────────────────────
  const tomarSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso requerido", "Necesitamos acceso a la cámara");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      cameraType: ImagePicker.CameraType.front,
    });
    if (!result.canceled) setSelfie(result.assets[0].uri);
  };

  // ── SUBIR IMAGEN ───────────────────────────────────────────────────────────
  const subirImagen = async (uri: string, bucket: string) => {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: "base64",
    });
    const arrayBuffer = decode(base64);
    const fileName = `${Date.now()}-${Math.random()}.jpg`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(fileName, arrayBuffer, { contentType: "image/jpeg" });

    if (error) {
      console.log(error);
      return null;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  };

  // ── ENVIAR ─────────────────────────────────────────────────────────────────
  const enviar = async () => {
    if (!fotoCI || !selfie) {
      Alert.alert(
        "Fotos requeridas",
        "Debe tomar ambas fotos antes de continuar",
      );
      return;
    }

    setEnviando(true);

    try {
      const fotoCIUrl = await subirImagen(fotoCI, "foto_carnet");
      const selfieUrl = await subirImagen(selfie, "selfie");

      if (!fotoCIUrl || !selfieUrl) {
        Alert.alert("Error", "No se pudieron subir las imágenes");
        setEnviando(false);
        return;
      }

      // Actualizar el mismo registro — sin crear duplicados
      // Vuelve a estado 1 (No verificado) para que el oficial revise de nuevo
      const { error } = await supabase
        .from("usuario_ciudadano")
        .update({
          foto_ci: fotoCIUrl,
          selfie: selfieUrl,
          id_estado_ciudadano: ESTADO_NO_VERIFICADO,
          motivo_rechazo: null,
        })
        .eq("id_usuario", Number(idUsuario));

      if (error) {
        console.log(error);
        Alert.alert("Error", "No se pudieron actualizar las fotos");
        setEnviando(false);
        return;
      }

      Alert.alert(
        "Fotos enviadas",
        "Tus nuevas fotos serán revisadas por un oficial.",
        [{ text: "Aceptar", onPress: () => router.back() }],
      );
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Ocurrió un error inesperado");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerBar}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={22} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle} allowFontScaling={false}>
          CORREGIR FOTOS
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {motivo && (
          <View style={styles.motivoBox}>
            <MaterialIcons name="info-outline" size={18} color="#9A3412" />
            <Text style={styles.motivoText} allowFontScaling={false}>
              Motivo del rechazo: {motivo}
            </Text>
          </View>
        )}

        {/* CARNET */}
        <View style={styles.section}>
          <Text style={styles.label} allowFontScaling={false}>
            Documento de identidad
          </Text>
          {fotoCI ? (
            <Image source={{ uri: fotoCI }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <MaterialIcons name="badge" size={48} color="#bbb" />
            </View>
          )}
          <Pressable style={styles.button} onPress={tomarFotoCI}>
            <MaterialIcons name="camera-alt" size={18} color="#fff" />
            <Text style={styles.buttonText} allowFontScaling={false}>
              {fotoCI ? "Volver a tomar foto" : "Tomar foto del carnet"}
            </Text>
          </Pressable>
        </View>

        {/* SELFIE */}
        <View style={styles.section}>
          <Text style={styles.label} allowFontScaling={false}>
            Verificación facial
          </Text>
          {selfie ? (
            <Image source={{ uri: selfie }} style={styles.selfie} />
          ) : (
            <View style={styles.placeholderSelfie}>
              <MaterialIcons name="face" size={48} color="#bbb" />
            </View>
          )}
          <Pressable style={styles.button} onPress={tomarSelfie}>
            <MaterialIcons name="camera-alt" size={18} color="#fff" />
            <Text style={styles.buttonText} allowFontScaling={false}>
              {selfie ? "Volver a tomar selfie" : "Tomar selfie"}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={[
            styles.send,
            (enviando || !fotoCI || !selfie) && { opacity: 0.6 },
          ]}
          onPress={enviar}
          disabled={enviando || !fotoCI || !selfie}
        >
          <Text style={styles.sendText} allowFontScaling={false}>
            {enviando ? "ENVIANDO..." : "ENVIAR PARA REVISIÓN"}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  headerBar: {
    height: 58,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
  },
  backButton: { padding: 4 },
  headerTitle: {
    color: colors.white,
    fontSize: fonts.text,
    fontFamily: "PoppinsBold",
  },
  container: { padding: spacing.md, paddingBottom: 40 },

  motivoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#FFEDD5",
    borderRadius: radius.medium,
    padding: 12,
    marginBottom: spacing.md,
  },
  motivoText: {
    flex: 1,
    color: "#9A3412",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "Poppins",
  },

  section: { marginBottom: spacing.lg },
  label: {
    fontSize: 15,
    color: "#222",
    marginBottom: 12,
    fontFamily: "PoppinsBold",
  },

  image: {
    width: "100%",
    height: 200,
    borderRadius: 18,
    backgroundColor: "#f1f1f1",
  },
  selfie: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignSelf: "center",
    backgroundColor: "#f1f1f1",
  },
  placeholder: {
    width: "100%",
    height: 200,
    borderRadius: 18,
    backgroundColor: "#f1f1f1",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderSelfie: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignSelf: "center",
    backgroundColor: "#f1f1f1",
    justifyContent: "center",
    alignItems: "center",
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.medium,
    paddingVertical: 12,
    marginTop: spacing.sm,
  },
  buttonText: {
    color: "#fff",
    fontSize: fonts.small,
    fontFamily: "PoppinsBold",
  },

  send: {
    backgroundColor: "#0b5f1b",
    paddingVertical: 16,
    borderRadius: radius.medium,
    alignItems: "center",
    marginTop: spacing.md,
  },
  sendText: { color: "#fff", fontSize: 15, fontFamily: "PoppinsBold" },
});

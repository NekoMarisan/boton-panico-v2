import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { decode } from "base64-arraybuffer";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import Header from "../components/Header";
import { colors } from "../styles/colors";
import { fonts, radius, shadows, spacing } from "../styles/theme";

const ESTADO_NO_VERIFICADO = 1;
const ESTADO_SUSPENDIDO = 4;
const ESTADO_REQUIERE_CORRECCION = 5;

// Detecta si un archivo es video usando mimeType, y si no está disponible,
// cae de respaldo a revisar la extensión del uri
const esVideo = (archivo: any) => {
  if (archivo.mimeType) return archivo.mimeType.startsWith("video");
  return /\.(mp4|mov|avi|mkv|webm)$/i.test(archivo.uri || "");
};

export default function Denuncia() {
  const fecha = new Date().toLocaleString();

  const [ubicacion, setUbicacion] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [archivos, setArchivos] = useState<any[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [latitud, setLatitud] = useState<number | null>(null);
  const [longitud, setLongitud] = useState<number | null>(null);

  const [recording, setRecording] = useState<any>(null);
  const [audioGrabado, setAudioGrabado] = useState<any>(null);
  const [grabando, setGrabando] = useState(false);

  // ── VERIFICAR ACCESO AL ENTRAR ────────────────────────────────────────────
  useEffect(() => {
    const verificarAcceso = async () => {
      const estadoStr = await AsyncStorage.getItem("id_estado_cuenta");
      const estado = Number(estadoStr) || ESTADO_NO_VERIFICADO;

      if (estado === ESTADO_SUSPENDIDO) {
        Alert.alert(
          "⛔ Cuenta suspendida",
          "No puedes enviar alertas. Preséntate al comando policial.",
          [{ text: "Volver", onPress: () => router.back() }],
        );
        return;
      }

      if (
        estado === ESTADO_NO_VERIFICADO ||
        estado === ESTADO_REQUIERE_CORRECCION
      ) {
        Alert.alert(
          "⚠️ Cuenta no verificada",
          "Para enviar alertas ciudadanas tu cuenta debe ser verificada por un oficial.\n\nPor ahora solo puedes usar el botón de pánico.",
          [{ text: "Volver", onPress: () => router.back() }],
        );
      }
    };

    verificarAcceso();
  }, []);

  // ── UBICACIÓN ─────────────────────────────────────────────────────────────
  const obtenerUbicacion = async () => {
    const permiso = await Location.requestForegroundPermissionsAsync();
    if (permiso.status !== "granted") {
      Alert.alert("Permiso denegado", "Debe permitir acceso a la ubicación");
      return;
    }
    const posicion = await Location.getCurrentPositionAsync({});
    const lat = posicion.coords.latitude;
    const lng = posicion.coords.longitude;
    setLatitud(lat);
    setLongitud(lng);
    setUbicacion(`${lat}, ${lng}`);
  };

  // ── GRABAR AUDIO ──────────────────────────────────────────────────────────
  const iniciarGrabacion = async () => {
    try {
      const permiso = await Audio.requestPermissionsAsync();
      if (permiso.status !== "granted") {
        Alert.alert("Permiso requerido", "Debe permitir acceso al micrófono");
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      setRecording(recording);
      setGrabando(true);
    } catch (error) {
      console.log("Error al iniciar grabación:", error);
    }
  };

  const detenerGrabacion = async () => {
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setAudioGrabado({ uri });
      setRecording(null);
      setGrabando(false);
    } catch (error) {
      console.log("Error al detener grabación:", error);
    }
  };

  // ── SELECCIONAR ARCHIVO ───────────────────────────────────────────────────
  const seleccionarArchivo = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (resultado.canceled) return;

    const nuevosArchivos = resultado.assets;
    if (archivos.length + nuevosArchivos.length > 5) {
      Alert.alert("Límite excedido", "Solo puede adjuntar hasta 5 evidencias");
      return;
    }

    const archivosValidos = nuevosArchivos.filter((file) => {
      if (file.fileSize && file.fileSize > 10000000) {
        Alert.alert(
          "Archivo demasiado grande",
          `${file.fileName || "Archivo"} supera los 10MB`,
        );
        return false;
      }
      return true;
    });

    setArchivos((prev) => [...prev, ...archivosValidos]);
  };

  // ── SUBIR ARCHIVO ─────────────────────────────────────────────────────────
  const subirArchivo = async (
    uri: string,
    mimeType: string,
    bucket: string,
    prefix: string,
  ) => {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: "base64",
    });
    const arrayBuffer = decode(base64);
    const extension = uri.split(".").pop();
    const fileName = `${prefix}_${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, arrayBuffer, { contentType: mimeType });

    if (uploadError)
      throw new Error(`Error al subir ${prefix}: ${uploadError.message}`);

    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  };

  // ── ENVIAR DENUNCIA ───────────────────────────────────────────────────────
  const enviarDenuncia = async () => {
    try {
      if (!ubicacion) {
        Alert.alert("Ubicación requerida", "Debe obtener la ubicación");
        return;
      }
      if (!descripcion.trim()) {
        Alert.alert("Descripción requerida", "Debe ingresar una descripción");
        return;
      }

      Alert.alert("Confirmar envío", "¿Desea enviar la alerta ciudadana?", [
        { text: "Seguir editando", style: "cancel" },
        {
          text: "Sí, enviar",
          onPress: async () => {
            try {
              setSubiendo(true);

              const id_usuario = await AsyncStorage.getItem("id_usuario");

              // Subir audio
              let audioUrl: string | null = null;
              if (audioGrabado?.uri) {
                try {
                  audioUrl = await subirArchivo(
                    audioGrabado.uri,
                    "audio/m4a",
                    "audio_alertas",
                    "audio",
                  );
                } catch (e) {
                  Alert.alert("Error", "No se pudo subir el audio");
                  return;
                }
              }

              // Subir evidencias
              const evidenciasSubidas = [];
              for (const archivo of archivos) {
                try {
                  const evidenciaUrl = await subirArchivo(
                    archivo.uri,
                    archivo.mimeType || "application/octet-stream",
                    "evidencias",
                    "evidencia",
                  );
                  evidenciasSubidas.push({
                    archivo: evidenciaUrl,
                    tipo_evidencia: esVideo(archivo) ? "video" : "imagen",
                  });
                } catch (e) {
                  Alert.alert("Error", "No se pudo subir una evidencia");
                  return;
                }
              }

              // Insertar alerta
              const { data: alertaInsertada, error: alertaError } =
                await supabase
                  .from("alerta")
                  .insert([
                    {
                      id_usuario: Number(id_usuario),
                      codigo_alerta: `DEN-${Date.now()}`,
                      categoria: "Alerta Ciudadana",
                      descripcion,
                      ubicacion,
                      latitud,
                      longitud,
                      prioridad: "Media",
                      id_estado_actual: 1,
                      audio_30s: audioUrl,
                    },
                  ])
                  .select()
                  .single();

              if (alertaError) {
                Alert.alert("Error", "No se pudo registrar la alerta");
                return;
              }

              // Insertar evidencias
              if (evidenciasSubidas.length > 0 && alertaInsertada) {
                await supabase.from("evidencia").insert(
                  evidenciasSubidas.map((ev) => ({
                    id_alerta: alertaInsertada.id_alerta,
                    tipo_evidencia: ev.tipo_evidencia,
                    archivo: ev.archivo,
                    fecha_subida: new Date().toISOString(),
                  })),
                );
              }

              Alert.alert(
                "Alerta enviada",
                "La denuncia fue registrada correctamente",
              );
              router.back();
            } catch (error) {
              console.log(error);
              Alert.alert("Error", "Ocurrió un error inesperado");
            } finally {
              setSubiendo(false);
            }
          },
        },
      ]);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Ocurrió un error inesperado");
    }
  };

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <View style={styles.safe}>
      <Header title="ALERTAS CIUDADANAS" back />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.section} allowFontScaling={false}>
            1. Detalle de la alerta
          </Text>

          <Text style={styles.label} allowFontScaling={false}>
            Fecha y hora del incidente
          </Text>
          <View style={styles.inputIcon}>
            <Text style={styles.inputText} allowFontScaling={false}>
              {fecha}
            </Text>
            <MaterialIcons
              name="calendar-today"
              size={16}
              color={colors.lightText}
            />
          </View>

          <Text style={styles.label} allowFontScaling={false}>
            Descripción detallada
          </Text>
          <TextInput
            style={styles.textArea}
            placeholder="Describe los hechos..."
            multiline
            value={descripcion}
            onChangeText={setDescripcion}
            placeholderTextColor="#999"
          />

          {/* AUDIO */}
          <View style={styles.audioBox}>
            <Pressable
              style={[
                styles.audioButton,
                grabando && { backgroundColor: "#c0392b" },
              ]}
              onPress={grabando ? detenerGrabacion : iniciarGrabacion}
            >
              <MaterialIcons
                name={grabando ? "stop" : "keyboard-voice"}
                size={28}
                color="#fff"
              />
            </Pressable>
            <Text style={styles.audioText} allowFontScaling={false}>
              {grabando
                ? "GRABANDO... PRESIONA PARA DETENER"
                : audioGrabado
                  ? "✓ AUDIO LISTO PARA ENVIAR"
                  : "PRESIONA PARA GRABAR"}
            </Text>
            {audioGrabado && !grabando && (
              <Pressable
                onPress={() => setAudioGrabado(null)}
                style={styles.audioDeleteBtn}
              >
                <Text style={styles.audioDeleteText} allowFontScaling={false}>
                  Eliminar audio
                </Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.label} allowFontScaling={false}>
            Ubicación
          </Text>
          <Pressable style={styles.inputIcon} onPress={obtenerUbicacion}>
            <Text style={styles.inputText} allowFontScaling={false}>
              {ubicacion || "Obtener ubicación actual"}
            </Text>
            <MaterialIcons
              name="location-on"
              size={16}
              color={colors.lightText}
            />
          </Pressable>

          <Text style={styles.section} allowFontScaling={false}>
            2. Adjuntar archivos
          </Text>
          <Text style={styles.helper} allowFontScaling={false}>
            Suba fotos o videos como evidencia.
          </Text>

          <View style={styles.fileArea}>
            <MaterialIcons
              name="upload-file"
              size={28}
              color={colors.primary}
            />
            <Text style={styles.fileText} allowFontScaling={false}>
              Arrastra los archivos aquí
            </Text>
            <Text style={styles.fileText} allowFontScaling={false}>
              o
            </Text>
            <Pressable style={styles.fileButton} onPress={seleccionarArchivo}>
              <Text style={styles.fileButtonText} allowFontScaling={false}>
                Seleccionar archivos
              </Text>
            </Pressable>
          </View>

          {archivos.length > 0 && (
            <View style={styles.previewGrid}>
              {archivos.map((item, index) => (
                <View key={index} style={styles.previewItem}>
                  {esVideo(item) ? (
                    <View style={styles.previewThumb}>
                      <MaterialIcons
                        name="videocam"
                        size={28}
                        color={colors.primary}
                      />
                    </View>
                  ) : (
                    <Image
                      source={{ uri: item.uri }}
                      style={styles.previewThumb}
                    />
                  )}

                  <Pressable
                    style={styles.previewDeleteBtn}
                    onPress={() =>
                      setArchivos(archivos.filter((_, i) => i !== index))
                    }
                  >
                    <MaterialIcons name="close" size={14} color="#fff" />
                  </Pressable>

                  <Text
                    style={styles.previewLabel}
                    allowFontScaling={false}
                    numberOfLines={1}
                  >
                    {esVideo(item) ? "Video" : "Foto"} {index + 1}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.warning}>
            <Text style={styles.warningText} allowFontScaling={false}>
              Recuerda que el uso indebido del sistema conlleva
              responsabilidades legales.
            </Text>
          </View>

          <Pressable
            style={[styles.send, subiendo && { opacity: 0.7 }]}
            onPress={enviarDenuncia}
            disabled={subiendo}
          >
            <Text style={styles.sendText} allowFontScaling={false}>
              {subiendo ? "ENVIANDO..." : "ENVIAR ALERTA CIUDADANA"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: 40 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.large,
    padding: spacing.md,
    ...shadows.card,
  },
  section: {
    fontSize: fonts.small,
    color: colors.text,
    marginBottom: spacing.sm,
    fontFamily: "PoppinsBold",
  },
  label: {
    fontSize: 12,
    color: colors.text,
    marginBottom: 6,
    marginTop: spacing.sm,
    fontFamily: "PoppinsBold",
  },
  helper: {
    color: colors.lightText,
    fontSize: 11,
    marginBottom: spacing.sm,
    fontFamily: "Poppins",
  },
  inputIcon: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderWidth: 1,
    borderColor: "#e3e3e3",
    borderRadius: radius.medium,
    paddingHorizontal: spacing.sm,
    paddingVertical: 12,
    marginBottom: spacing.sm,
  },
  inputText: {
    flex: 1,
    color: colors.text,
    fontSize: fonts.small,
    fontFamily: "Poppins",
  },
  textArea: {
    height: 100,
    backgroundColor: "#f8f8f8",
    borderWidth: 1,
    borderColor: "#e3e3e3",
    borderRadius: radius.medium,
    padding: spacing.sm,
    textAlignVertical: "top",
    color: colors.text,
    fontSize: fonts.small,
    fontFamily: "Poppins",
  },
  audioBox: {
    borderWidth: 1,
    borderColor: "#d8d8d8",
    borderRadius: radius.medium,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  audioButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  audioText: {
    marginTop: 10,
    color: colors.primary,
    fontSize: 11,
    fontFamily: "PoppinsBold",
    textAlign: "center",
  },
  audioDeleteBtn: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: radius.small,
    borderWidth: 1,
    borderColor: "#e74c3c",
  },
  audioDeleteText: {
    color: "#e74c3c",
    fontSize: 10,
    fontFamily: "PoppinsBold",
  },
  fileArea: {
    borderWidth: 1,
    borderColor: "#d8d8d8",
    borderStyle: "dashed",
    borderRadius: radius.medium,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  fileText: {
    marginTop: spacing.xs,
    color: colors.lightText,
    fontSize: fonts.small,
    fontFamily: "Poppins",
  },
  fileButton: {
    backgroundColor: colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: radius.medium,
    marginTop: spacing.sm,
  },
  fileButtonText: {
    color: colors.white,
    fontSize: fonts.small,
    fontFamily: "PoppinsBold",
  },
  previewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: spacing.md,
  },
  previewItem: {
    width: 78,
  },
  previewThumb: {
    width: 78,
    height: 78,
    borderRadius: radius.medium,
    backgroundColor: "#f1f1f1",
    justifyContent: "center",
    alignItems: "center",
  },
  previewDeleteBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#e74c3c",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.white,
  },
  previewLabel: {
    marginTop: 4,
    fontSize: 10,
    color: colors.lightText,
    fontFamily: "Poppins",
    textAlign: "center",
  },
  warning: {
    backgroundColor: "#FFF3E0",
    borderLeftWidth: 4,
    borderLeftColor: "#EF6C00",
    padding: 12,
    marginTop: spacing.md,
    borderRadius: radius.small,
  },
  warningText: {
    color: "#C25A00",
    fontSize: 11,
    lineHeight: 18,
    fontFamily: "Poppins",
  },
  send: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.medium,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  sendText: {
    color: colors.white,
    fontSize: fonts.small,
    fontFamily: "PoppinsBold",
  },
});
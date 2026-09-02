import {
  Alert,
  BackHandler,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter, useFocusEffect } from "expo-router";

import { useCallback, useEffect, useState } from "react";

import * as Location from "expo-location";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { Audio } from "expo-av";

import * as FileSystem from "expo-file-system/legacy";

import { decode } from "base64-arraybuffer";

import { supabase } from "../services/supabase";

import PanicButton from "../components/PanicButton";
import ServiceCard from "../components/ServiceCard";
import TopButton from "../components/TopButton";

import { colors } from "../styles/colors";
import { fonts, spacing } from "../styles/theme";

const EMERGENCIAS = {
  medica: "165",
  bomberos: "119",
  policia: "110",
};

const ESTADO_SUSPENDIDO = 4;
const ESTADO_REQUIERE_CORRECCION = 5;

export default function Panic() {
  const router = useRouter();

  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [grabando, setGrabando] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suspendido, setSuspendido] = useState(false);

  // ── VERIFICAR ESTADO DE CUENTA AL ENTRAR ──────────────────────────────────
  useEffect(() => {
    const verificarEstado = async () => {
      try {
        const idUsuario = await AsyncStorage.getItem("id_usuario");
        if (!idUsuario) return;

        const { data } = await supabase
          .from("usuario_ciudadano")
          .select("id_estado_ciudadano")
          .eq("id_usuario", Number(idUsuario))
          .single();

        const estado = data?.id_estado_ciudadano || 1;

        // Actualizar AsyncStorage con el estado actual
        await AsyncStorage.setItem("id_estado_cuenta", String(estado));

        if (estado === ESTADO_SUSPENDIDO) {
          setSuspendido(true);
          Alert.alert(
            "⛔ Cuenta suspendida",
            "Tu cuenta ha sido suspendida por enviar múltiples alertas falsas.\n\nDebes presentarte al comando policial para regularizar tu situación.",
            [{ text: "Entendido" }],
          );
        }
      } catch (error) {
        console.log("Error verificando estado:", error);
      }
    };

    verificarEstado();
  }, []);

  // ── CONFIRMAR SALIDA CON BOTÓN ATRÁS (ANDROID) ────────────────────────────
  // Como esta es la pantalla raíz tras el login (stack limpio), el botón
  // atrás cerraría la app directamente. Interceptamos para confirmar.
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert("Salir de la aplicación", "¿Deseas salir?", [
          { text: "Cancelar", style: "cancel" },
          { text: "Salir", onPress: () => BackHandler.exitApp() },
        ]);
        return true; // evita que el back nativo actúe por defecto
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );

      return () => subscription.remove();
    }, []),
  );

  // ── INICIAR GRABACIÓN ─────────────────────────────────────────────────────
  const iniciarGrabacion = async () => {
    if (suspendido) {
      Alert.alert(
        "⛔ Cuenta suspendida",
        "No puedes enviar alertas. Preséntate al comando policial para reactivar tu cuenta.",
      );
      return;
    }

    try {
      if (recording || loading) return;

      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permiso denegado", "Debe permitir el acceso al micrófono");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const resultado = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );

      setRecording(resultado.recording);
      setGrabando(true);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudo iniciar la grabación");
    }
  };

  // ── DETENER GRABACIÓN ─────────────────────────────────────────────────────
  const detenerGrabacion = async () => {
    try {
      if (!recording) return;

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      setRecording(null);
      setGrabando(false);

      confirmarEnvio(uri);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudo detener la grabación");
    }
  };

  // ── CONFIRMAR ENVÍO ───────────────────────────────────────────────────────
  const confirmarEnvio = (uri: any) => {
    Alert.alert("Enviar alerta", "¿Desea enviar la alerta de pánico?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Enviar", onPress: () => enviarAlerta(uri) },
    ]);
  };

  // ── ENVIAR ALERTA ─────────────────────────────────────────────────────────
  const enviarAlerta = async (uri: any) => {
    try {
      setLoading(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permiso denegado",
          "Debe permitir el acceso a la ubicación",
        );
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const lat = location.coords.latitude;
      const lng = location.coords.longitude;

      const id_usuario = await AsyncStorage.getItem("id_usuario");
      if (!id_usuario) {
        Alert.alert("Error", "No se encontró el usuario");
        setLoading(false);
        return;
      }

      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: "base64",
      });
      const arrayBuffer = decode(base64);
      const fileName = `audio_${Date.now()}.m4a`;

      const { error: uploadError } = await supabase.storage
        .from("audio_alertas")
        .upload(fileName, arrayBuffer, { contentType: "audio/m4a" });

      if (uploadError) {
        console.log(uploadError);
        Alert.alert("Error", "No se pudo subir el audio");
        setLoading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("audio_alertas")
        .getPublicUrl(fileName);

      const { error } = await supabase.from("alerta").insert([
        {
          id_usuario: Number(id_usuario),
          codigo_alerta: `ALT-${Date.now()}`,
          categoria: "Panico",
          descripcion: "Alerta enviada desde aplicación móvil",
          audio_30s: urlData.publicUrl,
          ubicacion: `${lat}, ${lng}`,
          latitud: lat,
          longitud: lng,
          prioridad: "Alta",
          id_estado_actual: 1,
        },
      ]);

      if (error) {
        console.log(error);
        Alert.alert("Error", "No se pudo enviar la alerta");
        setLoading(false);
        return;
      }

      setLoading(false);
      Alert.alert("Alerta enviada", "La alerta fue registrada correctamente");
    } catch (error) {
      console.log(error);
      setLoading(false);
      Alert.alert("Error", "Ocurrió un error inesperado");
    }
  };

  // ── NAVEGAR A DENUNCIA (verificar estado antes) ───────────────────────────
  const irADenuncia = async () => {
    const estadoStr = await AsyncStorage.getItem("id_estado_cuenta");
    const estado = Number(estadoStr) || 1;

    if (estado === ESTADO_SUSPENDIDO) {
      Alert.alert(
        "⛔ Cuenta suspendida",
        "No puedes enviar alertas. Preséntate al comando policial para reactivar tu cuenta.",
      );
      return;
    }

    if (estado === 1 || estado === ESTADO_REQUIERE_CORRECCION) {
      Alert.alert(
        "⚠️ Cuenta no verificada",
        "Para enviar alertas ciudadanas tu cuenta debe ser verificada por un oficial.\n\nPor ahora solo puedes usar el botón de pánico.",
        [{ text: "Entendido" }],
      );
      return;
    }

    router.push("/denuncia");
  };

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title} allowFontScaling={false}>
            BOTÓN DE PÁNICO
          </Text>
          <Text style={styles.subtitle} allowFontScaling={false}>
            Mantenga presionado el botón{"\n"}para grabar y enviar una alerta.
          </Text>
        </View>

        {/* BANNER SUSPENDIDO */}
        {suspendido && (
          <View style={styles.bannerSuspendido}>
            <Text style={styles.bannerTexto} allowFontScaling={false}>
              ⛔ Cuenta suspendida — Preséntate al comando policial
            </Text>
          </View>
        )}

        {/* MENÚ */}
        <View style={styles.topMenu}>
          <TopButton
            icon="menu-book"
            title="Tutorial"
            onPress={() => router.push("/tutorial")}
          />
          <TopButton
            icon="report"
            title="Alerta Ciudadana"
            onPress={irADenuncia}
          />
          <TopButton
            icon="history"
            title="Historial"
            onPress={() => router.push("/historial")}
          />
          <TopButton
            icon="person"
            title="Perfil"
            onPress={() => router.push("/perfil")}
          />
        </View>

        {/* BOTÓN DE PÁNICO */}
        <View style={styles.centerArea}>
          <PanicButton
            onPressIn={iniciarGrabacion}
            onPressOut={detenerGrabacion}
            grabando={grabando}
            disabled={suspendido}
          />
          <Text style={styles.holdText} allowFontScaling={false}>
            {suspendido
              ? "Cuenta suspendida"
              : grabando
                ? "Grabando emergencia..."
                : "Mantenga presionado"}
          </Text>
        </View>

        {/* SERVICIOS */}
        <View style={styles.services}>
          <ServiceCard
            icon="local-hospital"
            title="Asistencia Médica"
            subtitle="Servicio médico de emergencia"
            telefono={EMERGENCIAS.medica}
          />
          <ServiceCard
            icon="local-fire-department"
            title="Bomberos"
            subtitle="Emergencias por incendio"
            telefono={EMERGENCIAS.bomberos}
          />
          <ServiceCard
            icon="local-police"
            title="Policía"
            subtitle="Seguridad pública"
            telefono={EMERGENCIAS.policia}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  container: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    alignItems: "center",
  },
  title: {
    fontSize: fonts.title,
    color: colors.primary,
    marginBottom: spacing.xs,
    textAlign: "center",
    fontFamily: "PoppinsBold",
  },
  subtitle: {
    color: colors.lightText,
    textAlign: "center",
    lineHeight: 20,
    fontSize: fonts.text,
    paddingHorizontal: spacing.sm,
    fontFamily: "Poppins",
  },
  bannerSuspendido: {
    width: "100%",
    backgroundColor: "#fee2e2",
    borderLeftWidth: 4,
    borderLeftColor: "#ef4444",
    padding: 12,
    borderRadius: 10,
    marginBottom: spacing.md,
  },
  bannerTexto: {
    color: "#b91c1c",
    fontSize: 12,
    fontFamily: "PoppinsBold",
    textAlign: "center",
  },
  topMenu: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  centerArea: {
    justifyContent: "center",
    alignItems: "center",
    marginVertical: spacing.md,
  },
  holdText: {
    marginTop: spacing.md,
    color: colors.lightText,
    fontSize: fonts.small,
    fontFamily: "Poppins",
  },
  services: { width: "100%", alignItems: "center", marginTop: spacing.md },
});


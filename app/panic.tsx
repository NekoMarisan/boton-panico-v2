import {
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from "react-native";

import { useRouter } from "expo-router";

import { useState } from "react";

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

import {
  fonts,
  spacing
} from "../styles/theme";

// ── NÚMEROS DE EMERGENCIA BOLIVIA ─────────────────────────────────────────────
// Ajusta estos números según tu ciudad/departamento
const EMERGENCIAS = {
  medica:    "165",   // SEDES / ambulancia
  bomberos:  "119",   // Bomberos Bolivia
  policia:   "110",   // Policía Bolivia
};

export default function Panic() {

  const router = useRouter();

  const [recording, setRecording] =
    useState<Audio.Recording | null>(null);

  const [grabando, setGrabando] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  // ── INICIAR GRABACIÓN ─────────────────────────────────────────────────────

  const iniciarGrabacion = async () => {

    try {

      if (recording || loading) return;

      const permission =
        await Audio.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permiso denegado",
          "Debe permitir el acceso al micrófono"
        );
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS:   true,
        playsInSilentModeIOS: true
      });

      const resultado =
        await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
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
    Alert.alert(
      "Enviar alerta",
      "¿Desea enviar la alerta de pánico?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Enviar", onPress: () => enviarAlerta(uri) }
      ]
    );
  };

  // ── ENVIAR ALERTA ─────────────────────────────────────────────────────────

  const enviarAlerta = async (uri: any) => {

    try {

      setLoading(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permiso denegado", "Debe permitir el acceso a la ubicación");
        setLoading(false);
        return;
      }

      const location =
        await Location.getCurrentPositionAsync({});

      const lat = location.coords.latitude;
      const lng = location.coords.longitude;

      const id_usuario =
        await AsyncStorage.getItem("id_usuario");

      if (!id_usuario) {
        Alert.alert("Error", "No se encontró el usuario");
        setLoading(false);
        return;
      }

      const base64 =
        await FileSystem.readAsStringAsync(uri, { encoding: "base64" });

      const arrayBuffer = decode(base64);
      const fileName    = `audio_${Date.now()}.m4a`;

      const { error: uploadError } =
        await supabase.storage
          .from("audio_alertas")
          .upload(fileName, arrayBuffer, { contentType: "audio/m4a" });

      if (uploadError) {
        console.log(uploadError);
        Alert.alert("Error", "No se pudo subir el audio");
        setLoading(false);
        return;
      }

      const { data: urlData } =
        supabase.storage
          .from("audio_alertas")
          .getPublicUrl(fileName);

      const { error } =
        await supabase
          .from("alerta")
          .insert([{
            id_usuario:      Number(id_usuario),
            codigo_alerta:   `ALT-${Date.now()}`,
            categoria:       "Panico",
            descripcion:     "Alerta enviada desde aplicación móvil",
            audio_30s:       urlData.publicUrl,
            ubicacion:       `${lat}, ${lng}`,
            latitud:         lat,
            longitud:        lng,
            prioridad:       "Alta",
            id_estado_actual: 1
          }]);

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
            Mantenga presionado el botón{"\n"}
            para grabar y enviar una alerta.
          </Text>
        </View>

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
            onPress={() => router.push("/denuncia")}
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
          />
          <Text style={styles.holdText} allowFontScaling={false}>
            {grabando ? "Grabando emergencia..." : "Mantenga presionado"}
          </Text>
        </View>

        {/* SERVICIOS DE EMERGENCIA — ahora con llamada directa */}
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

  safe: {
    flex:            1,
    backgroundColor: colors.white
  },

  container: {
    flexGrow:         1,
    alignItems:       "center",
    paddingHorizontal: spacing.md,
    paddingBottom:    spacing.xl
  },

  header: {
    marginTop:    spacing.lg,
    marginBottom: spacing.md,
    alignItems:   "center"
  },

  title: {
    fontSize:     fonts.title,
    color:        colors.primary,
    marginBottom: spacing.xs,
    textAlign:    "center",
    fontFamily:   "PoppinsBold"
  },

  subtitle: {
    color:            colors.lightText,
    textAlign:        "center",
    lineHeight:       20,
    fontSize:         fonts.text,
    paddingHorizontal: spacing.sm,
    fontFamily:       "Poppins"
  },

  topMenu: {
    width:          "100%",
    flexDirection:  "row",
    justifyContent: "space-between",
    alignItems:     "center",
    marginTop:      spacing.md,
    marginBottom:   spacing.lg
  },

  centerArea: {
    justifyContent: "center",
    alignItems:     "center",
    marginVertical: spacing.md
  },

  holdText: {
    marginTop:  spacing.md,
    color:      colors.lightText,
    fontSize:   fonts.small,
    fontFamily: "Poppins"
  },

  services: {
    width:      "100%",
    alignItems: "center",
    marginTop:  spacing.md
  }

});
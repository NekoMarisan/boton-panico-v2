import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router, useLocalSearchParams } from "expo-router";

import * as FileSystem from "expo-file-system/legacy";

import { decode } from "base64-arraybuffer";

import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "../services/supabase";

const ESTADO_NO_VERIFICADO = 1;
const ESTADO_VERIFICADO = 2;
const ESTADO_ADVERTIDO = 3;
const ESTADO_SUSPENDIDO = 4;

export default function Register() {
  const params = useLocalSearchParams();

  const nombreInicial = typeof params.nombre === "string" ? params.nombre : "";
  const ciInicial = typeof params.ci === "string" ? params.ci : "";
  const fotoCI = typeof params.fotoCI === "string" ? params.fotoCI : "";
  const selfie = typeof params.selfie === "string" ? params.selfie : "";

  const [nombre, setNombre] = useState(nombreInicial);
  const [ci, setCi] = useState(ciInicial);
  const [celular, setCelular] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const validarCelular = (valor: string) => /^[678]\d{7}$/.test(valor.trim());

  const validarEmail = (valor: string) => {
    if (!valor.trim()) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
  };

  const subirImagen = async (uri: string, bucket: string) => {
    try {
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
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  const guardarSesion = async (usuario: any) => {
    await AsyncStorage.setItem("usuarioRegistrado", "true");
    await AsyncStorage.setItem("id_usuario", usuario.id_usuario.toString());
    await AsyncStorage.setItem(
      "id_estado_cuenta",
      String(usuario.id_estado_ciudadano || ESTADO_NO_VERIFICADO),
    );
    await AsyncStorage.setItem("usuarioDatos", JSON.stringify(usuario));
  };

  const redirigirSegunEstado = (estado: number) => {
    if (estado === ESTADO_NO_VERIFICADO) {
      Alert.alert(
        "⚠️ Cuenta no verificada",
        "Tu identidad aún no ha sido verificada por un oficial. Por ahora solo puedes usar el botón de pánico.",
        [{ text: "Entendido", onPress: () => router.replace("/panic") }],
      );
    } else if (estado === ESTADO_ADVERTIDO) {
      Alert.alert(
        "⚠️ Cuenta advertida",
        "Tu cuenta tiene alertas desestimadas. Más desestimaciones resultarán en la suspensión de tu cuenta.",
        [{ text: "Entendido", onPress: () => router.replace("/panic") }],
      );
    } else {
      router.replace("/panic");
    }
  };

  const registrarUsuario = async () => {
    try {
      if (!nombre.trim() || !ci.trim() || !celular.trim()) {
        Alert.alert("Campos incompletos", "Complete los campos obligatorios");
        return;
      }
      if (!validarCelular(celular)) {
        Alert.alert(
          "Celular inválido",
          "Ingrese un número boliviano válido (8 dígitos, empieza en 6, 7 u 8)",
        );
        return;
      }
      if (!validarEmail(email)) {
        Alert.alert("Correo inválido", "Ingrese un correo electrónico válido");
        return;
      }

      setLoading(true);

      const { data: usuarioExistente, error: buscarError } = await supabase
        .from("usuario_ciudadano")
        .select("*")
        .eq("ci", ci.trim())
        .maybeSingle();

      if (buscarError) {
        console.log(buscarError);
        Alert.alert(
          "Error",
          "No se pudo verificar el registro. Intenta de nuevo.",
        );
        setLoading(false);
        return;
      }

      if (usuarioExistente) {
        if (usuarioExistente.celular !== celular.trim()) {
          Alert.alert(
            "Datos incorrectos",
            "El número de celular no coincide con el registro existente para este CI",
          );
          setLoading(false);
          return;
        }

        await guardarSesion(usuarioExistente);
        setLoading(false);

        const estado =
          usuarioExistente.id_estado_ciudadano || ESTADO_NO_VERIFICADO;

        // Suspendido — no puede entrar
        if (estado === ESTADO_SUSPENDIDO) {
          Alert.alert(
            "⛔ Cuenta suspendida",
            "Tu cuenta ha sido suspendida por enviar múltiples alertas falsas.\n\nDebes presentarte al comando policial para regularizar tu situación.",
            [{ text: "Entendido", style: "cancel" }],
          );
          return;
        }

        const nombreCorto =
          usuarioExistente.nombre_completo?.split(" ")[0] || "ciudadano";
        Alert.alert(
          "Bienvenido",
          `Hola ${nombreCorto}, inicio de sesión correcto.`,
          [{ text: "Continuar", onPress: () => redirigirSegunEstado(estado) }],
        );
        return;
      }

      // NUEVO USUARIO
      const fotoCIUrl = await subirImagen(fotoCI, "foto_carnet");
      if (!fotoCIUrl) {
        Alert.alert("Error", "No se pudo subir el carnet");
        setLoading(false);
        return;
      }

      const selfieUrl = await subirImagen(selfie, "selfie");
      if (!selfieUrl) {
        Alert.alert("Error", "No se pudo subir la selfie");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("usuario_ciudadano")
        .insert([
          {
            nombre_completo: nombre.trim(),
            ci: ci.trim(),
            celular: celular.trim(),
            email: email.trim() || null,
            foto_ci: fotoCIUrl,
            selfie: selfieUrl,
            id_estado_ciudadano: ESTADO_NO_VERIFICADO,
          },
        ])
        .select()
        .single();

      if (error) {
        console.log(error);
        Alert.alert("Error", "No se pudo registrar");
        setLoading(false);
        return;
      }

      await guardarSesion(data);
      setLoading(false);

      Alert.alert(
        "Registro exitoso",
        "Tu cuenta fue creada correctamente.\n\n⚠️ Tu identidad aún no ha sido verificada. Por ahora solo puedes usar el botón de pánico.",
        [{ text: "Entendido", onPress: () => router.replace("/panic") }],
      );
    } catch (error) {
      console.log(error);
      setLoading(false);
      Alert.alert("Error", "Ocurrió un error inesperado");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title} allowFontScaling={false}>
            Registro ciudadano
          </Text>
          <Text style={styles.subtitle} allowFontScaling={false}>
            Verifique su información antes de finalizar el registro.
          </Text>

          <View style={styles.section}>
            <Text style={styles.label} allowFontScaling={false}>
              Documento de identidad
            </Text>
            <Image source={{ uri: fotoCI }} style={styles.image} />
          </View>

          <View style={styles.section}>
            <Text style={styles.label} allowFontScaling={false}>
              Verificación facial
            </Text>
            <Image source={{ uri: selfie }} style={styles.selfie} />
          </View>

          <TextInput
            style={styles.input}
            placeholder="Nombre completo *"
            placeholderTextColor="#888"
            value={nombre}
            onChangeText={setNombre}
            autoCapitalize="words"
            allowFontScaling={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Carnet de identidad *"
            placeholderTextColor="#888"
            value={ci}
            onChangeText={setCi}
            keyboardType="numeric"
            allowFontScaling={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Celular * (ej: 71234567)"
            placeholderTextColor="#888"
            value={celular}
            onChangeText={setCelular}
            keyboardType="phone-pad"
            maxLength={8}
            allowFontScaling={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Correo electrónico (opcional)"
            placeholderTextColor="#888"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            allowFontScaling={false}
          />

          <Pressable
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={registrarUsuario}
            disabled={loading}
          >
            <Text style={styles.buttonText} allowFontScaling={false}>
              {loading ? "REGISTRANDO..." : "FINALIZAR REGISTRO"}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { paddingHorizontal: 22, paddingTop: 25, paddingBottom: 45 },
  title: {
    fontSize: 30,
    color: "#0b5f1b",
    textAlign: "center",
    marginBottom: 10,
    fontFamily: "PoppinsBold",
  },
  subtitle: {
    textAlign: "center",
    color: "#666",
    lineHeight: 22,
    marginBottom: 30,
    fontSize: 15,
    fontFamily: "Poppins",
  },
  section: { marginBottom: 25 },
  label: {
    fontSize: 15,
    color: "#222",
    marginBottom: 12,
    fontFamily: "PoppinsBold",
  },
  image: {
    width: "100%",
    height: 210,
    borderRadius: 18,
    backgroundColor: "#f1f1f1",
  },
  selfie: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignSelf: "center",
    backgroundColor: "#f1f1f1",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e2e2e2",
    backgroundColor: "#fafafa",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 15,
    marginBottom: 16,
    fontSize: 15,
    color: "#111",
    fontFamily: "Poppins",
  },
  button: {
    backgroundColor: "#0b5f1b",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    letterSpacing: 0.5,
    fontFamily: "PoppinsBold",
  },
});
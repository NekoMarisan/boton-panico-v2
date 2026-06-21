import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useEffect, useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router } from "expo-router";

import { supabase } from "../services/supabase";

import Header from "../components/Header";

type Usuario = {
  id_usuario: number;
  nombre: string;
  ci: string;
  celular: string;
  email?: string;
  fotoCI?: string;
  selfie?: string;
};

const ESTADOS_CUENTA: Record<
  number,
  { label: string; color: string; bg: string }
> = {
  1: { label: "No verificado", color: "#7B4F00", bg: "#FFF3CD" },
  2: { label: "Verificado", color: "#1B5E20", bg: "#E8F5E9" },
  3: { label: "Advertido", color: "#7B1FA2", bg: "#F3E5F5" },
  4: { label: "Suspendido", color: "#B71C1C", bg: "#FFEBEE" },
  5: { label: "Requiere corrección", color: "#9A3412", bg: "#FFEDD5" },
};

const ESTADO_REQUIERE_CORRECCION = 5;

export default function Perfil() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [estadoCuenta, setEstadoCuenta] = useState<number | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState<string | null>(null);

  useEffect(() => {
    cargarUsuario();
  }, []);

  const cargarUsuario = async () => {
    try {
      const datos = await AsyncStorage.getItem("usuarioDatos");
      if (!datos) return;

      const usuarioGuardado = JSON.parse(datos);

      const usuarioFormateado: Usuario = {
        id_usuario: usuarioGuardado.id_usuario,
        nombre: usuarioGuardado.nombre || usuarioGuardado.nombre_completo,
        ci: usuarioGuardado.ci,
        celular: usuarioGuardado.celular,
        email: usuarioGuardado.email,
        fotoCI: usuarioGuardado.fotoCI || usuarioGuardado.foto_ci,
        selfie: usuarioGuardado.selfie,
      };

      setUsuario(usuarioFormateado);

      // Obtener estado y motivo de rechazo actualizados desde Supabase
      // (más confiable que AsyncStorage, que puede estar desactualizado)
      const { data, error } = await supabase
        .from("usuario_ciudadano")
        .select("id_estado_ciudadano, motivo_rechazo")
        .eq("id_usuario", usuarioGuardado.id_usuario)
        .single();

      if (!error && data) {
        setEstadoCuenta(data.id_estado_ciudadano);
        setMotivoRechazo(data.motivo_rechazo || null);
        await AsyncStorage.setItem(
          "id_estado_cuenta",
          String(data.id_estado_ciudadano),
        );
      } else {
        // fallback a AsyncStorage si falla la consulta
        const estadoGuardado = await AsyncStorage.getItem("id_estado_cuenta");
        if (estadoGuardado) setEstadoCuenta(Number(estadoGuardado));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const irACorregirFotos = () => {
    if (!usuario) return;
    router.push({
      pathname: "/corregir-fotos" as any,
      params: {
        id_usuario: String(usuario.id_usuario),
        motivo: motivoRechazo || "",
      },
    });
  };

  const infoEstado =
    estadoCuenta != null ? (ESTADOS_CUENTA[estadoCuenta] ?? null) : null;

  return (
    <View style={styles.safeArea}>
      <Header title="PERFIL DE USUARIO" back />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {usuario && (
          <>
            {/* PERFIL */}
            <View style={styles.card}>
              {usuario.selfie && (
                <Image source={{ uri: usuario.selfie }} style={styles.avatar} />
              )}

              <Text style={styles.name} allowFontScaling={false}>
                {usuario.nombre}
              </Text>

              {/* BADGE DE ESTADO DE CUENTA */}
              {infoEstado && (
                <View
                  style={[
                    styles.estadoBadge,
                    { backgroundColor: infoEstado.bg },
                  ]}
                >
                  <View
                    style={[
                      styles.estadoDot,
                      { backgroundColor: infoEstado.color },
                    ]}
                  />
                  <Text
                    style={[styles.estadoText, { color: infoEstado.color }]}
                    allowFontScaling={false}
                  >
                    {infoEstado.label}
                  </Text>
                </View>
              )}

              <View style={styles.infoContainer}>
                <Text style={styles.label} allowFontScaling={false}>
                  Carnet de identidad
                </Text>
                <Text style={styles.info} allowFontScaling={false}>
                  {usuario.ci}
                </Text>
              </View>

              <View style={styles.infoContainer}>
                <Text style={styles.label} allowFontScaling={false}>
                  Celular
                </Text>
                <Text style={styles.info} allowFontScaling={false}>
                  {usuario.celular}
                </Text>
              </View>

              <View style={styles.infoContainer}>
                <Text style={styles.label} allowFontScaling={false}>
                  Correo electrónico
                </Text>
                <Text style={styles.info} allowFontScaling={false}>
                  {usuario.email || "No registrado"}
                </Text>
              </View>
            </View>

            {/* AVISO: NO VERIFICADO */}
            {estadoCuenta === 1 && (
              <View
                style={[
                  styles.aviso,
                  { borderLeftColor: "#F59E0B", backgroundColor: "#FFFBEB" },
                ]}
              >
                <Text
                  style={[styles.avisoText, { color: "#92400E" }]}
                  allowFontScaling={false}
                >
                  Tu cuenta aún no ha sido verificada. Solo puedes usar el botón
                  de pánico.
                </Text>
              </View>
            )}

            {/* AVISO: ADVERTIDO */}
            {estadoCuenta === 3 && (
              <View
                style={[
                  styles.aviso,
                  { borderLeftColor: "#9333EA", backgroundColor: "#F3E5F5" },
                ]}
              >
                <Text
                  style={[styles.avisoText, { color: "#6B21A8" }]}
                  allowFontScaling={false}
                >
                  Tu cuenta tiene una advertencia activa. Evita el uso indebido
                  del sistema.
                </Text>
              </View>
            )}

            {/* AVISO: SUSPENDIDO */}
            {estadoCuenta === 4 && (
              <View
                style={[
                  styles.aviso,
                  { borderLeftColor: "#DC2626", backgroundColor: "#FFEBEE" },
                ]}
              >
                <Text
                  style={[styles.avisoText, { color: "#B91C1C" }]}
                  allowFontScaling={false}
                >
                  Tu cuenta está suspendida. Contacta a las autoridades para más
                  información.
                </Text>
              </View>
            )}

            {/* AVISO: REQUIERE CORRECCIÓN */}
            {estadoCuenta === ESTADO_REQUIERE_CORRECCION && (
              <View
                style={[
                  styles.aviso,
                  { borderLeftColor: "#EA580C", backgroundColor: "#FFEDD5" },
                ]}
              >
                <Text
                  style={[styles.avisoTitle, { color: "#9A3412" }]}
                  allowFontScaling={false}
                >
                  Tus fotos fueron rechazadas
                </Text>
                {motivoRechazo && (
                  <Text
                    style={[
                      styles.avisoText,
                      { color: "#9A3412", marginTop: 4 },
                    ]}
                    allowFontScaling={false}
                  >
                    Motivo: {motivoRechazo}
                  </Text>
                )}
                <Text
                  style={[styles.avisoText, { color: "#9A3412", marginTop: 6 }]}
                  allowFontScaling={false}
                >
                  Vuelve a tomar tu foto de carnet y selfie para continuar con
                  la verificación.
                </Text>

                <Pressable
                  style={styles.botonCorregir}
                  onPress={irACorregirFotos}
                >
                  <Text
                    style={styles.botonCorregirText}
                    allowFontScaling={false}
                  >
                    VOLVER A SUBIR FOTOS
                  </Text>
                </Pressable>
              </View>
            )}

            {/* DOCUMENTO */}
            {usuario.fotoCI && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} allowFontScaling={false}>
                  Documento de identidad
                </Text>
                <Image source={{ uri: usuario.fotoCI }} style={styles.image} />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { padding: 18, paddingBottom: 40 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    marginBottom: 25,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 18,
    borderWidth: 4,
    borderColor: "#0b5f1b",
  },
  name: {
    fontSize: 22,
    color: "#111",
    marginBottom: 16,
    fontFamily: "PoppinsBold",
  },

  estadoBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
    gap: 6,
  },
  estadoDot: { width: 8, height: 8, borderRadius: 4 },
  estadoText: { fontSize: 12, fontFamily: "PoppinsBold" },

  infoContainer: {
    width: "100%",
    backgroundColor: "#f8f8f8",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#777",
    marginBottom: 4,
    fontFamily: "Poppins",
  },
  info: { fontSize: 15, color: "#222", fontFamily: "PoppinsBold" },

  aviso: {
    borderLeftWidth: 4,
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },
  avisoTitle: { fontSize: 14, fontFamily: "PoppinsBold" },
  avisoText: { fontSize: 13, lineHeight: 20, fontFamily: "Poppins" },

  botonCorregir: {
    backgroundColor: "#EA580C",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
  },
  botonCorregirText: { color: "#fff", fontSize: 13, fontFamily: "PoppinsBold" },

  section: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },

  sectionTitle: {
    fontSize: 18,
    color: "#111",
    marginBottom: 16,
    fontFamily: "PoppinsBold",
  },
  image: {
    width: "100%",
    aspectRatio: 1.6,
    borderRadius: 16,
    resizeMode: "cover",
  },
});

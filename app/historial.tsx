import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useEffect, useState } from "react";

import { MaterialIcons } from "@expo/vector-icons";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router } from "expo-router";

import { supabase } from "../services/supabase";

import AlertCard from "../components/AlertCard";

import { colors } from "../styles/colors";

import { fonts, spacing } from "../styles/theme";

// Mapeo de etiqueta visible → valor que viene de nombre_estado en Supabase
// Ajusta estos valores si tu BD usa nombres distintos
const FILTROS = [
  { label: "Todas", valor: "todas" },
  { label: "Verificación", valor: "verificacion" },
  { label: "Intervención", valor: "intervencion" },
  { label: "Atendido", valor: "atendido" },
  { label: "Desestimado", valor: "desestimado" },
];

// Normaliza un string: minúsculas y sin tildes
const normalizar = (str: string) =>
  (str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

export default function Historial() {
  const [filtro, setFiltro] = useState("todas");
  const [alertas, setAlertas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ── CARGAR ALERTAS ─────────────────────────────────────────────────────────

  const cargarAlertas = async (idUsuario?: string) => {
    try {
      const id = idUsuario || (await AsyncStorage.getItem("id_usuario"));
      if (!id) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("alerta")
        .select(
          `
          *,
          estado_alerta (
            nombre_estado
          )
        `,
        )
        .eq("id_usuario", Number(id))
        .order("id_alerta", { ascending: false });

      if (error) {
        console.log(error);
        return;
      }

      setAlertas(data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // ── INICIALIZACIÓN + TIEMPO REAL ───────────────────────────────────────────

  useEffect(() => {
    let suscripcion: any;

    const init = async () => {
      const idUsuario = await AsyncStorage.getItem("id_usuario");
      if (!idUsuario) {
        setLoading(false);
        return;
      }

      await cargarAlertas(idUsuario);

      // Escuchar cambios en las alertas de este usuario
      // Se dispara cuando el despachador cambia el estado (id_estado_actual)
      suscripcion = supabase
        .channel(`historial-${idUsuario}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "alerta",
            filter: `id_usuario=eq.${idUsuario}`,
          },
          () => {
            cargarAlertas(idUsuario);
          },
        )
        .on(
          // Por si se insertan nuevas alertas (desde otro dispositivo, etc.)
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "alerta",
            filter: `id_usuario=eq.${idUsuario}`,
          },
          () => {
            cargarAlertas(idUsuario);
          },
        )
        .subscribe();
    };

    init();

    return () => {
      if (suscripcion) supabase.removeChannel(suscripcion);
    };
  }, []);

  // ── FILTRADO (normalizado) ─────────────────────────────────────────────────

  const alertasFiltradas =
    filtro === "todas"
      ? alertas
      : alertas.filter((item) => {
          const nombreEstado = item.estado_alerta?.nombre_estado || "";
          return normalizar(nombreEstado).includes(filtro);
        });

  // ── RENDER ─────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={22} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle} allowFontScaling={false}>
          HISTORIAL
        </Text>
        <View style={{ width: 22 }} />
      </View>

      {/* FILTROS */}
      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTROS.map((item) => (
            <Pressable
              key={item.valor}
              style={[
                styles.filter,
                filtro === item.valor && styles.filterActive,
              ]}
              onPress={() => setFiltro(item.valor)}
            >
              <Text
                style={[
                  styles.filterText,
                  filtro === item.valor && styles.filterTextActive,
                ]}
                allowFontScaling={false}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* LISTA */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {alertasFiltradas.length === 0 ? (
            <View style={styles.empty}>
              <MaterialIcons name="history" size={50} color="#bbb" />
              <Text style={styles.emptyText} allowFontScaling={false}>
                No existen alertas registradas
              </Text>
            </View>
          ) : (
            alertasFiltradas.map((item) => (
              <AlertCard key={item.id_alerta} alerta={item} />
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },

  headerBar: {
    height: 58,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
  },

  backButton: {
    padding: 4,
  },

  headerTitle: {
    color: colors.white,
    fontSize: fonts.text,
    fontFamily: "PoppinsBold",
  },

  filtersContainer: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  filters: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: 8,
  },

  filter: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },

  filterActive: {
    backgroundColor: colors.primary,
  },

  filterText: {
    color: colors.primary,
    fontSize: fonts.small,
    fontFamily: "Poppins",
  },

  filterTextActive: {
    color: colors.white,
    fontFamily: "PoppinsBold",
  },

  container: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },

  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  empty: {
    marginTop: 80,
    alignItems: "center",
  },

  emptyText: {
    marginTop: spacing.sm,
    color: colors.lightText,
    fontSize: fonts.small,
    fontFamily: "Poppins",
  },
});

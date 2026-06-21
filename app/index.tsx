// index.tsx corregido
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import { supabase } from "../services/supabase";

export default function Index() {
  const montado = useRef(true); // ✅ evitar navegación si se desmontó

  useEffect(() => {
    checkUser();
    return () => { montado.current = false; };
  }, []);

  const checkUser = async () => {
    try {
      const id_usuario = await AsyncStorage.getItem("id_usuario");

      if (!id_usuario) {
        if (montado.current) router.replace("/permissions");
        return;
      }

      // ✅ Verificar que el usuario aún existe en Supabase
      const { data, error } = await supabase
        .from("usuario_ciudadano")
        .select("id_usuario")
        .eq("id_usuario", Number(id_usuario))
        .single();

      if (!montado.current) return;

      if (error || !data) {
        // Sesión fantasma — limpiar y mandar a registro
        await AsyncStorage.multiRemove(["id_usuario", "usuarioDatos", "usuarioRegistrado"]);
        router.replace("/permissions");
      } else {
        router.replace("/panic");
      }

    } catch (error) {
      console.log(error);
      if (montado.current) router.replace("/permissions");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
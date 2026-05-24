/*import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {

    // VERIFICAR SI YA EXISTE SESIÓN
    const id_usuario = await AsyncStorage.getItem("id_usuario");

    // SI YA EXISTE USUARIO
    if (id_usuario) {

      router.replace("/panic");

    } else {

      // PRIMER INGRESO
      router.replace("/permissions");

    }

  };

  return (

    <View
      style={{
        flex:1,
        justifyContent:"center",
        alignItems:"center"
      }}
    >

      <ActivityIndicator size="large" />

    </View>

  );

}*/

import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {

  useEffect(() => {
    resetearSesion();
  }, []);

  const resetearSesion = async () => {

    // BORRAR SESIÓN
    await AsyncStorage.removeItem("id_usuario");

    // IR A PERMISOS
    router.replace("/permissions");

  };

  return (

    <View
      style={{
        flex:1,
        justifyContent:"center",
        alignItems:"center"
      }}
    >

      <ActivityIndicator size="large" />

    </View>

  );

}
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
  View
} from "react-native";

import {
  useState
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  router,
  useLocalSearchParams
} from "expo-router";

import * as FileSystem from "expo-file-system/legacy";

import {
  decode
} from "base64-arraybuffer";

import {
  SafeAreaView
} from "react-native-safe-area-context";

import {
  supabase
} from "../services/supabase";

export default function Register() {

  // PARAMS

  const params = useLocalSearchParams();

  const nombreInicial =
    typeof params.nombre === "string"
      ? params.nombre
      : "";

  const ciInicial =
    typeof params.ci === "string"
      ? params.ci
      : "";

  const fotoCI =
    typeof params.fotoCI === "string"
      ? params.fotoCI
      : "";

  const selfie =
    typeof params.selfie === "string"
      ? params.selfie
      : "";

  // STATES

  const [nombre, setNombre] =
    useState(nombreInicial);

  const [ci, setCi] =
    useState(ciInicial);

  const [celular, setCelular] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // SUBIR IMAGEN

  const subirImagen = async (
    uri:string,
    bucket:string
  ) => {

    try {

      const base64 =
        await FileSystem.readAsStringAsync(uri,{
          encoding:"base64"
        });

      const arrayBuffer =
        decode(base64);

      const fileName =
        `${Date.now()}-${Math.random()}.jpg`;

      const { error } =
        await supabase.storage
          .from(bucket)
          .upload(fileName,arrayBuffer,{
            contentType:"image/jpeg"
          });

      if(error){

        console.log(error);

        return null;

      }

      const { data } =
        supabase.storage
          .from(bucket)
          .getPublicUrl(fileName);

      return data.publicUrl;

    } catch (error) {

      console.log(error);

      return null;

    }

  };

// REGISTRAR O INICIAR SESIÓN

const registrarUsuario = async () => {

  try {

    if(
      !nombre ||
      !ci ||
      !celular
    ){

      Alert.alert(
        "Campos incompletos",
        "Complete los campos obligatorios"
      );

      return;

    }

    setLoading(true);

    // VERIFICAR SI EL USUARIO YA EXISTE

    const {
      data:usuarioExistente
    } = await supabase
      .from("usuario_ciudadano")
      .select("*")
      .eq("ci",ci)
      .single();

    // SI YA EXISTE → INICIAR SESIÓN

    if(usuarioExistente){

      await AsyncStorage.setItem(
        "usuarioRegistrado",
        "true"
      );

      await AsyncStorage.setItem(
        "id_usuario",
        usuarioExistente.id_usuario.toString()
      );

      await AsyncStorage.setItem(
        "usuarioDatos",
        JSON.stringify(usuarioExistente)
      );

      setLoading(false);

      Alert.alert(
        "Bienvenido",
        "Inicio de sesión correcto",
        [
          {
            text:"Continuar",
            onPress:() =>
              router.replace("/panic")
          }
        ]
      );

      return;

    }

    // FOTO CARNET

    const fotoCIUrl =
      await subirImagen(
        fotoCI,
        "foto_carnet"
      );

    if(!fotoCIUrl){

      Alert.alert(
        "Error",
        "No se pudo subir el carnet"
      );

      setLoading(false);

      return;

    }

    // SELFIE

    const selfieUrl =
      await subirImagen(
        selfie,
        "selfie"
      );

    if(!selfieUrl){

      Alert.alert(
        "Error",
        "No se pudo subir la selfie"
      );

      setLoading(false);

      return;

    }

    // INSERTAR NUEVO USUARIO

    const { data, error } =
      await supabase
        .from("usuario_ciudadano")
        .insert([
          {
            nombre_completo:nombre,
            ci:ci,
            celular:celular,
            email:email,
            foto_ci:fotoCIUrl,
            selfie:selfieUrl
          }
        ])
        .select()
        .single();

    if(error){

      console.log(error);

      Alert.alert(
        "Error",
        "No se pudo registrar"
      );

      setLoading(false);

      return;

    }

    // GUARDAR SESIÓN

    await AsyncStorage.setItem(
      "usuarioRegistrado",
      "true"
    );

    await AsyncStorage.setItem(
      "id_usuario",
      data.id_usuario.toString()
    );

    await AsyncStorage.setItem(
      "usuarioDatos",
      JSON.stringify(data)
    );

    setLoading(false);

    Alert.alert(
      "Registro exitoso",
      "Usuario registrado correctamente",
      [
        {
          text:"Continuar",
          onPress:() =>
            router.replace("/panic")
        }
      ]
    );

  } catch (error) {

    console.log(error);

    setLoading(false);

    Alert.alert(
      "Error",
      "Ocurrió un error inesperado"
    );

  }

};

  return (

    <SafeAreaView style={styles.safe}>

      <KeyboardAvoidingView
        style={{ flex:1 }}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : "height"
        }
      >

        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* TÍTULO */}

          <Text
            style={styles.title}
            allowFontScaling={false}
          >
            Registro ciudadano
          </Text>

          <Text
            style={styles.subtitle}
            allowFontScaling={false}
          >
            Verifique su información antes
            de finalizar el registro.
          </Text>

          {/* CARNET */}

          <View style={styles.section}>

            <Text
              style={styles.label}
              allowFontScaling={false}
            >
              Documento de identidad
            </Text>

            <Image
              source={{ uri:fotoCI }}
              style={styles.image}
            />

          </View>

          {/* SELFIE */}

          <View style={styles.section}>

            <Text
              style={styles.label}
              allowFontScaling={false}
            >
              Verificación facial
            </Text>

            <Image
              source={{ uri:selfie }}
              style={styles.selfie}
            />

          </View>

          {/* INPUTS */}

          <TextInput
            style={styles.input}
            placeholder="Nombre completo"
            placeholderTextColor="#888"
            value={nombre}
            onChangeText={setNombre}
            allowFontScaling={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Carnet de identidad"
            placeholderTextColor="#888"
            value={ci}
            onChangeText={setCi}
            keyboardType="numeric"
            allowFontScaling={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Celular"
            placeholderTextColor="#888"
            value={celular}
            onChangeText={setCelular}
            keyboardType="phone-pad"
            allowFontScaling={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Correo electrónico"
            placeholderTextColor="#888"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            allowFontScaling={false}
          />

          {/* BOTÓN */}

          <Pressable
            style={[
              styles.button,
              loading && {
                opacity:0.7
              }
            ]}
            onPress={registrarUsuario}
            disabled={loading}
          >

            <Text
              style={styles.buttonText}
              allowFontScaling={false}
            >
              {
                loading
                  ? "REGISTRANDO..."
                  : "FINALIZAR REGISTRO"
              }
            </Text>

          </Pressable>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safe:{
    flex:1,
    backgroundColor:"#fff"
  },

  container:{
    paddingHorizontal:22,
    paddingTop:25,
    paddingBottom:45
  },

  title:{
    fontSize:30,
    color:"#0b5f1b",
    textAlign:"center",
    marginBottom:10,
    fontFamily:"PoppinsBold"
  },

  subtitle:{
    textAlign:"center",
    color:"#666",
    lineHeight:22,
    marginBottom:30,
    fontSize:15,
    fontFamily:"Poppins"
  },

  section:{
    marginBottom:25
  },

  label:{
    fontSize:15,
    color:"#222",
    marginBottom:12,
    fontFamily:"PoppinsBold"
  },

  image:{
    width:"100%",
    height:210,
    borderRadius:18,
    backgroundColor:"#f1f1f1"
  },

  selfie:{
    width:170,
    height:170,
    borderRadius:85,
    alignSelf:"center",
    backgroundColor:"#f1f1f1"
  },

  input:{
    borderWidth:1,
    borderColor:"#e2e2e2",
    backgroundColor:"#fafafa",
    borderRadius:14,
    paddingHorizontal:16,
    paddingVertical:15,
    marginBottom:16,
    fontSize:15,
    color:"#111",
    fontFamily:"Poppins"
  },

  button:{
    backgroundColor:"#0b5f1b",
    paddingVertical:18,
    borderRadius:16,
    alignItems:"center",
    marginTop:10
  },

  buttonText:{
    color:"#fff",
    fontSize:15,
    letterSpacing:0.5,
    fontFamily:"PoppinsBold"
  }

});
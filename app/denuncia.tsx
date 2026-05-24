import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  SafeAreaView
} from "react-native";

import { useState } from "react";

import {
  MaterialIcons
} from "@expo/vector-icons";

import {
  router
} from "expo-router";

import * as ImagePicker from "expo-image-picker";

import * as Location from "expo-location";

import * as FileSystem from "expo-file-system/legacy";

import { decode } from "base64-arraybuffer";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { supabase } from "../services/supabase";

import { colors } from "../styles/colors";

import {
  fonts,
  spacing,
  radius,
  shadows
} from "../styles/theme";

export default function Denuncia() {

  const fecha =
    new Date().toLocaleString();

  const [ubicacion, setUbicacion] =
    useState("");

  const [descripcion, setDescripcion] =
    useState("");

  const [archivo, setArchivo] =
    useState<any>(null);

  const [subiendo, setSubiendo] =
    useState(false);

  // UBICACIÓN

  const obtenerUbicacion = async () => {

    const permiso =
      await Location.requestForegroundPermissionsAsync();

    if(permiso.status !== "granted"){

      Alert.alert(
        "Permiso denegado",
        "Debe permitir acceso a la ubicación"
      );

      return;

    }

    const posicion =
      await Location.getCurrentPositionAsync({});

    const coords =
      posicion.coords.latitude +
      ", " +
      posicion.coords.longitude;

    setUbicacion(coords);

  };

  // ARCHIVO

  const seleccionarArchivo = async () => {

    const resultado =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes:["images","videos"],
        quality:1
      });

    if(!resultado.canceled){

      const file =
        resultado.assets[0];

      if(
        file.fileSize &&
        file.fileSize > 10000000
      ){

        Alert.alert(
          "Archivo demasiado grande",
          "El archivo supera los 10MB"
        );

        return;

      }

      setArchivo(file);

    }

  };

  // ENVIAR

  const enviarDenuncia = async () => {

    try {

      if(!ubicacion){

        Alert.alert(
          "Ubicación requerida",
          "Debe obtener la ubicación"
        );

        return;

      }

      if(!descripcion.trim()){

        Alert.alert(
          "Descripción requerida",
          "Debe ingresar una descripción"
        );

        return;

      }

      setSubiendo(true);

      const id_usuario =
        await AsyncStorage.getItem("id_usuario");

      let evidenciaUrl = null;

      // SUBIR ARCHIVO

      if(archivo){

        const base64 =
          await FileSystem.readAsStringAsync(
            archivo.uri,
            {
              encoding:"base64"
            }
          );

        const arrayBuffer =
          decode(base64);

        const extension =
          archivo.uri.split(".").pop();

        const fileName =
          `evidencia_${Date.now()}.${extension}`;

        const { error:uploadError } =
          await supabase.storage
            .from("evidencias")
            .upload(
              fileName,
              arrayBuffer,
              {
                contentType:
                  archivo.mimeType ||
                  "image/jpeg"
              }
            );

        if(uploadError){

          console.log(uploadError);

          Alert.alert(
            "Error",
            "No se pudo subir el archivo"
          );

          setSubiendo(false);

          return;

        }

        const { data } =
          supabase.storage
            .from("evidencias")
            .getPublicUrl(fileName);

        evidenciaUrl =
          data.publicUrl;

      }

      // INSERTAR ALERTA

      const {
        data:alertaData,
        error:alertaError
      } = await supabase
        .from("alerta")
        .insert([
          {
            id_usuario:Number(id_usuario),
            codigo_alerta:`DEN-${Date.now()}`,
            categoria:"Alerta Ciudadana",
            descripcion,
            ubicacion,
            prioridad:"Media",
            id_estado_actual:1
          }
        ])
        .select()
        .single();

      if(alertaError){

        console.log(alertaError);

        Alert.alert(
          "Error",
          "No se pudo crear la alerta"
        );

        setSubiendo(false);

        return;

      }

      // INSERTAR EVIDENCIA

      if(evidenciaUrl){

        await supabase
          .from("evidencia")
          .insert([
            {
              id_alerta:
                alertaData.id_alerta,
              tipo_evidencia:"Archivo",
              archivo:evidenciaUrl
            }
          ]);

      }

      Alert.alert(
        "Alerta enviada",
        "La denuncia fue registrada correctamente"
      );

      setDescripcion("");

      setUbicacion("");

      setArchivo(null);

      router.back();

    } catch (error) {

      console.log(error);

      Alert.alert(
        "Error",
        "Ocurrió un error inesperado"
      );

    } finally {

      setSubiendo(false);

    }

  };

  return (

    <SafeAreaView style={styles.safe}>

      {/* HEADER */}

      <View style={styles.headerBar}>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >

          <MaterialIcons
            name="arrow-back"
            size={22}
            color={colors.white}
          />

        </Pressable>

        <Text
          style={styles.headerTitle}
          allowFontScaling={false}
        >
          Alerta ciudadana
        </Text>

        <View style={{ width:22 }} />

      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >

        {/* HEADER */}

        <View style={styles.header}>

          <MaterialIcons
            name="report"
            size={42}
            color={colors.primary}
          />

          <Text
            style={styles.title}
            allowFontScaling={false}
          >
            Reportar incidente
          </Text>

          <Text
            style={styles.subtitle}
            allowFontScaling={false}
          >
            Reporte incidentes o situaciones
            sospechosas adjuntando evidencia.
          </Text>

        </View>

        {/* FORMULARIO */}

        <View style={styles.card}>

          {/* FECHA */}

          <Text
            style={styles.label}
            allowFontScaling={false}
          >
            Fecha y hora
          </Text>

          <View style={styles.inputIcon}>

            <Text
              style={styles.inputText}
              allowFontScaling={false}
            >
              {fecha}
            </Text>

            <MaterialIcons
              name="calendar-today"
              size={16}
              color={colors.lightText}
            />

          </View>

          {/* UBICACIÓN */}

          <Text
            style={styles.label}
            allowFontScaling={false}
          >
            Ubicación
          </Text>

          <Pressable
            style={styles.inputIcon}
            onPress={obtenerUbicacion}
          >

            <Text
              style={styles.inputText}
              allowFontScaling={false}
            >
              {
                ubicacion ||
                "Obtener ubicación actual"
              }
            </Text>

            <MaterialIcons
              name="location-on"
              size={16}
              color={colors.lightText}
            />

          </Pressable>

          {/* DESCRIPCIÓN */}

          <Text
            style={styles.label}
            allowFontScaling={false}
          >
            Descripción
          </Text>

          <TextInput
            style={styles.textArea}
            placeholder="Describe lo ocurrido..."
            multiline
            value={descripcion}
            onChangeText={setDescripcion}
            placeholderTextColor="#999"
          />

          {/* ARCHIVO */}

          <Text
            style={styles.label}
            allowFontScaling={false}
          >
            Evidencia
          </Text>

          <View style={styles.fileArea}>

            <MaterialIcons
              name="upload-file"
              size={28}
              color={colors.primary}
            />

            <Text
              style={styles.fileText}
              allowFontScaling={false}
            >
              Imágenes o videos
            </Text>

            <Pressable
              style={styles.fileButton}
              onPress={seleccionarArchivo}
            >

              <Text
                style={styles.fileButtonText}
                allowFontScaling={false}
              >
                Seleccionar archivo
              </Text>

            </Pressable>

            {
              archivo && (

                <Text
                  style={styles.selected}
                  allowFontScaling={false}
                >
                  Archivo seleccionado
                </Text>

              )
            }

          </View>

        </View>

        {/* BOTONES */}

        <View style={styles.buttons}>

          <Pressable
            style={styles.cancel}
            onPress={() => router.back()}
          >

            <Text
              style={styles.cancelText}
              allowFontScaling={false}
            >
              Cancelar
            </Text>

          </Pressable>

          <Pressable
            style={styles.send}
            onPress={enviarDenuncia}
          >

            <Text
              style={styles.sendText}
              allowFontScaling={false}
            >
              {
                subiendo
                  ? "Enviando..."
                  : "Enviar"
              }
            </Text>

          </Pressable>

        </View>

      </ScrollView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safe:{
    flex:1,
    backgroundColor:colors.background
  },

  headerBar:{
    height:58,
    backgroundColor:colors.primary,

    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",

    paddingHorizontal:spacing.md
  },

  backButton:{
    padding:4
  },

  headerTitle:{
    color:colors.white,
    fontSize:fonts.text,
    fontFamily:"PoppinsBold"
  },

  container:{
    padding:spacing.md,
    paddingBottom:spacing.xl
  },

  header:{
    alignItems:"center",
    marginBottom:spacing.lg
  },

  title:{
    fontSize:fonts.subtitle,
    color:colors.primary,

    marginTop:spacing.sm,
    marginBottom:spacing.xs,

    fontFamily:"PoppinsBold"
  },

  subtitle:{
    textAlign:"center",
    color:colors.lightText,

    fontSize:fonts.small,
    lineHeight:18,

    fontFamily:"Poppins"
  },

  card:{
    backgroundColor:colors.white,

    borderRadius:radius.large,

    padding:spacing.md,

    ...shadows.card
  },

  label:{
    fontSize:fonts.small,

    color:colors.text,

    marginBottom:spacing.xs,
    marginTop:spacing.sm,

    fontFamily:"PoppinsBold"
  },

  inputIcon:{
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center",

    backgroundColor:"#f8f8f8",

    borderWidth:1,
    borderColor:"#e3e3e3",

    borderRadius:radius.medium,

    paddingHorizontal:spacing.sm,
    paddingVertical:10,

    marginBottom:spacing.sm
  },

  inputText:{
    flex:1,

    color:colors.text,

    fontSize:fonts.small,

    fontFamily:"Poppins"
  },

  textArea:{
    height:100,

    backgroundColor:"#f8f8f8",

    borderWidth:1,
    borderColor:"#e3e3e3",

    borderRadius:radius.medium,

    padding:spacing.sm,

    textAlignVertical:"top",

    color:colors.text,

    fontSize:fonts.small,

    fontFamily:"Poppins"
  },

  fileArea:{
    borderWidth:1,
    borderColor:"#d8d8d8",
    borderStyle:"dashed",

    borderRadius:radius.medium,

    padding:spacing.md,

    alignItems:"center",

    marginTop:spacing.sm
  },

  fileText:{
    marginTop:spacing.xs,
    marginBottom:spacing.sm,

    color:colors.lightText,

    fontSize:fonts.small,

    fontFamily:"Poppins"
  },

  fileButton:{
    backgroundColor:colors.primary,

    paddingVertical:9,
    paddingHorizontal:16,

    borderRadius:radius.medium
  },

  fileButtonText:{
    color:colors.white,

    fontSize:fonts.small,

    fontFamily:"PoppinsBold"
  },

  selected:{
    marginTop:spacing.sm,

    color:colors.primary,

    fontSize:fonts.small,

    fontFamily:"Poppins"
  },

  buttons:{
    flexDirection:"row",
    justifyContent:"space-between",

    marginTop:spacing.lg
  },

  cancel:{
    width:"48%",

    backgroundColor:"#777",

    paddingVertical:12,

    borderRadius:radius.medium,

    alignItems:"center"
  },

  send:{
    width:"48%",

    backgroundColor:colors.primary,

    paddingVertical:12,

    borderRadius:radius.medium,

    alignItems:"center"
  },

  cancelText:{
    color:colors.white,

    fontSize:fonts.small,

    fontFamily:"PoppinsBold"
  },

  sendText:{
    color:colors.white,

    fontSize:fonts.small,

    fontFamily:"PoppinsBold"
  }

});
import {
  MaterialIcons
} from "@expo/vector-icons";

import {
  router
} from "expo-router";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
  Alert,
  ScrollView,
  SafeAreaView,
  StatusBar
} from "react-native";

import * as Location from "expo-location";

import * as ImagePicker from "expo-image-picker";

import {
  Camera
} from "expo-camera";

import {
  colors
} from "../styles/colors";

import {
  fonts,
  spacing,
  radius,
  shadows
} from "../styles/theme";

const permissions = [

  {
    icon:"location-on",
    title:"Ubicación",
    text:"Permite compartir su ubicación en tiempo real durante emergencias."
  },

  {
    icon:"folder",
    title:"Archivos y galería",
    text:"Necesario para adjuntar evidencias, fotografías y documentos."
  },

  {
    icon:"photo-camera",
    title:"Cámara",
    text:"Utilizada para capturar fotografías del carnet y realizar verificación facial."
  }

];

export default function Permissions(){

  const aceptar = async () => {

    try {

      const locationPermission =
        await Location.requestForegroundPermissionsAsync();

      const cameraPermission =
        await Camera.requestCameraPermissionsAsync();

      const mediaPermission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if(
        locationPermission.status !== "granted" ||
        cameraPermission.status !== "granted" ||
        mediaPermission.status !== "granted"
      ){

        Alert.alert(
          "Permisos requeridos",
          "Debe aceptar todos los permisos para continuar"
        );

        return;

      }

      router.replace("/dni-info" as any);

    } catch (error) {

      console.log(error);

      Alert.alert(
        "Error",
        "No se pudieron solicitar permisos"
      );

    }

  };

  return(

    <SafeAreaView style={styles.safeArea}>

      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >

        {/* ICONO */}

        <View style={styles.iconBackground}>

          <MaterialIcons
            name="security"
            size={58}
            color={colors.primary}
          />

        </View>

        {/* TÍTULO */}

        <Text
          allowFontScaling={false}
          style={styles.title}
        >
          Permisos necesarios
        </Text>

        {/* DESCRIPCIÓN */}

        <Text
          allowFontScaling={false}
          style={styles.subtitle}
        >
          Para garantizar el correcto funcionamiento
          del sistema, necesitamos acceso a ciertos
          permisos del dispositivo.
        </Text>

        {/* CARD */}

        <View style={styles.card}>

          {permissions.map((item,index)=>(

            <View
              key={index}
              style={styles.permissionItem}
            >

              <View style={styles.iconBox}>

                <MaterialIcons
                  name={item.icon as any}
                  size={22}
                  color={colors.primary}
                />

              </View>

              <View style={styles.textContainer}>

                <Text
                  allowFontScaling={false}
                  style={styles.permissionTitle}
                >
                  {item.title}
                </Text>

                <Text
                  allowFontScaling={false}
                  style={styles.permissionText}
                >
                  {item.text}
                </Text>

              </View>

            </View>

          ))}

        </View>

        {/* PRIVACIDAD */}

        <Text
          allowFontScaling={false}
          style={styles.privacy}
        >
          Sus datos serán utilizados únicamente
          con fines de identificación, seguridad
          y atención de emergencias.
        </Text>

        {/* BOTÓN */}

        <Pressable
          style={({pressed})=>[
            styles.button,
            pressed && styles.buttonPressed
          ]}
          onPress={aceptar}
        >

          <Text
            allowFontScaling={false}
            style={styles.buttonText}
          >
            ACEPTAR Y CONTINUAR
          </Text>

        </Pressable>

      </ScrollView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safeArea:{
    flex:1,
    backgroundColor:colors.background
  },

  scroll:{
    flexGrow:1,
    paddingHorizontal:18,
    paddingVertical:22,
    justifyContent:"center"
  },

  iconBackground:{
    width:95,
    height:95,

    borderRadius:48,

    backgroundColor:"#e9f7ec",

    justifyContent:"center",
    alignItems:"center",

    alignSelf:"center",

    marginBottom:18
  },

  title:{
    fontSize:24,

    color:colors.primary,

    textAlign:"center",

    marginBottom:8,

    fontFamily:"PoppinsBold"
  },

  subtitle:{
    fontSize:14,

    color:colors.text,

    textAlign:"center",

    lineHeight:20,

    marginBottom:20,

    fontFamily:"Poppins"
  },

  card:{
    backgroundColor:colors.white,

    borderRadius:18,

    padding:16,

    marginBottom:18,

    ...shadows.card
  },

  permissionItem:{
    flexDirection:"row",

    alignItems:"flex-start",

    marginBottom:14
  },

  iconBox:{
    width:42,
    height:42,

    borderRadius:12,

    backgroundColor:"#eef8f0",

    justifyContent:"center",
    alignItems:"center",

    marginRight:12
  },

  textContainer:{
    flex:1
  },

  permissionTitle:{
    fontSize:14,

    color:"#111",

    marginBottom:2,

    fontFamily:"PoppinsBold"
  },

  permissionText:{
    fontSize:12,

    color:colors.text,

    lineHeight:18,

    fontFamily:"Poppins"
  },

  privacy:{
    fontSize:11,

    color:colors.lightText,

    textAlign:"center",

    lineHeight:18,

    marginBottom:24,

    fontFamily:"Poppins"
  },

  button:{
    backgroundColor:colors.primary,

    paddingVertical:14,

    borderRadius:14,

    alignItems:"center"
  },

  buttonPressed:{
    opacity:0.9,
    transform:[{scale:0.98}]
  },

  buttonText:{
    color:colors.white,

    fontSize:13,

    fontFamily:"PoppinsBold"
  }

});
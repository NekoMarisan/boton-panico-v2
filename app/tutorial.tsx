import {
  View,
  Text,
  StyleSheet,
  ScrollView
} from "react-native";

import {
  MaterialIcons
} from "@expo/vector-icons";

import { colors } from "../styles/colors";
import Header from "../components/Header";

import {
  fonts,
  spacing,
  radius,
  shadows
} from "../styles/theme";

const tutoriales = [

  {
    icon:"warning",
    title:"Botón de pánico",
    text:
      "Mantenga presionado el botón principal para grabar automáticamente un audio de emergencia. Al soltarlo, podrá enviar la alerta junto con su ubicación actual."
  },

  {
    icon:"mic",
    title:"Grabación automática",
    text:
      "El sistema grabará evidencia de audio durante algunos segundos para ayudar a identificar la situación reportada."
  },

  {
    icon:"location-on",
    title:"Ubicación en tiempo real",
    text:
      "Cada alerta enviada incluirá su ubicación GPS para facilitar una respuesta rápida de las autoridades."
  },

  {
    icon:"report",
    title:"Alertas ciudadanas",
    text:
      "Puede reportar incidentes, actividades sospechosas o emergencias adjuntando imágenes o videos como evidencia."
  },

  {
    icon:"history",
    title:"Historial",
    text:
      "Desde la sección historial podrá consultar las alertas enviadas anteriormente y revisar su estado."
  },

  {
    icon:"person",
    title:"Perfil de usuario",
    text:
      "Su información personal y documentos registrados serán utilizados únicamente con fines de identificación y seguridad."
  }

];

export default function Tutorial(){

  return(

    <View style={styles.safe}>

      <Header title="TUTORIAL" back />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >

        {/* HEADER */}

        <View style={styles.topArea}>

          <MaterialIcons
            name="play-circle-filled"
            size={52}
            color={colors.primary}
          />

          <Text
            style={styles.title}
            allowFontScaling={false}
          >
            ¿Cómo usar la aplicación?
          </Text>

          <Text
            style={styles.subtitle}
            allowFontScaling={false}
          >
            Conozca las funciones principales
            del sistema de seguridad y alerta.
          </Text>

        </View>

        {/* TARJETAS */}

        {
          tutoriales.map((item,index)=>(

            <View
              key={index}
              style={styles.card}
            >

              <View style={styles.iconBox}>

                <MaterialIcons
                  name={item.icon as any}
                  size={24}
                  color={colors.primary}
                />

              </View>

              <View style={styles.textContainer}>

                <Text
                  style={styles.cardTitle}
                  allowFontScaling={false}
                >
                  {item.title}
                </Text>

                <Text
                  style={styles.cardText}
                  allowFontScaling={false}
                >
                  {item.text}
                </Text>

              </View>

            </View>

          ))
        }

      </ScrollView>

    </View>

  );

}

const styles = StyleSheet.create({

  safe:{
    flex:1,
    backgroundColor:colors.background
  },

  container:{
    padding:spacing.md,
    paddingBottom:spacing.xl
  },

  topArea:{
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

    marginBottom:spacing.md,

    flexDirection:"row",

    ...shadows.card
  },

  iconBox:{
    width:48,
    height:48,

    borderRadius:radius.medium,

    backgroundColor:"#eef8f0",

    justifyContent:"center",
    alignItems:"center",

    marginRight:spacing.sm
  },

  textContainer:{
    flex:1
  },

  cardTitle:{
    color:colors.text,

    fontSize:fonts.text,

    marginBottom:4,

    fontFamily:"PoppinsBold"
  },

  cardText:{
    color:colors.lightText,

    fontSize:fonts.small,

    lineHeight:19,

    fontFamily:"Poppins"
  }

});
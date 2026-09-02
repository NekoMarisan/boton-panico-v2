import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ScrollView
} from "react-native";

import {
  SafeAreaView
} from "react-native-safe-area-context";

import {
  MaterialIcons
} from "@expo/vector-icons";

import {
  router
} from "expo-router";

import {
  colors
} from "../styles/colors";

import {
  fonts,
  spacing,
  radius,
  shadows
} from "../styles/theme";

const consejos = [
  "Coloque el carnet sobre una superficie plana",
  "Mantenga buena iluminación",
  "Evite reflejos o sombras",
  "Alinee el documento dentro del marco"
];

export default function DniInfo() {

  return (

    <SafeAreaView style={styles.safe}>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >

        {/* ICONO */}

        <View style={styles.iconBackground}>

          <MaterialIcons
            name="badge"
            size={58}
            color={colors.primary}
          />

        </View>

        {/* TÍTULO */}

        <Text
          allowFontScaling={false}
          style={styles.title}
        >
          Verificación de identidad
        </Text>

        {/* DESCRIPCIÓN */}

        <Text
          allowFontScaling={false}
          style={styles.description}
        >
          Necesitamos verificar su identidad
          mediante una fotografía del carnet.
        </Text>

        {/* CARD */}

        <View style={styles.card}>

          {consejos.map((item,index)=>(

            <View
              key={index}
              style={styles.row}
            >

              <MaterialIcons
                name="check-circle"
                size={18}
                color={colors.primary}
              />

              <Text
                allowFontScaling={false}
                style={styles.item}
              >
                {item}
              </Text>

            </View>

          ))}

        </View>

        {/* PRIVACIDAD */}

        <Text
          allowFontScaling={false}
          style={styles.privacy}
        >
          La información capturada será utilizada
          únicamente para verificación y seguridad.
        </Text>

        {/* BOTÓN */}

        <Pressable
          style={({pressed})=>[
            styles.button,
            pressed && styles.buttonPressed
          ]}
          onPress={() => router.replace("/scanDni" as any)}
        >

          <Text
            allowFontScaling={false}
            style={styles.buttonText}
          >
            CONTINUAR
          </Text>

        </Pressable>

      </ScrollView>

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safe:{
    flex:1,
    backgroundColor:colors.background
  },

  scroll:{
    flexGrow:1,
    justifyContent:"center",

    paddingHorizontal:spacing.lg,
    paddingVertical:spacing.xl
  },

  iconBackground:{
    width:105,
    height:105,

    borderRadius:52,

    backgroundColor:"#e9f7ec",

    justifyContent:"center",
    alignItems:"center",

    alignSelf:"center",

    marginBottom:spacing.lg
  },

  title:{
    fontSize:fonts.title,

    color:colors.primary,

    textAlign:"center",

    marginBottom:spacing.sm,

    fontFamily:"PoppinsBold"
  },

  description:{
    fontSize:fonts.text,

    color:colors.text,

    textAlign:"center",

    lineHeight:22,

    marginBottom:spacing.lg,

    fontFamily:"Poppins"
  },

  card:{
    backgroundColor:colors.white,

    borderRadius:radius.large,

    padding:spacing.lg,

    marginBottom:spacing.lg,

    ...shadows.card
  },

  row:{
    flexDirection:"row",

    alignItems:"center",

    marginBottom:spacing.md
  },

  item:{
    flex:1,

    marginLeft:10,

    color:colors.text,

    fontSize:fonts.small,

    lineHeight:20,

    fontFamily:"Poppins"
  },

  privacy:{
    textAlign:"center",

    color:colors.lightText,

    fontSize:fonts.small,

    lineHeight:20,

    marginBottom:spacing.xl,

    fontFamily:"Poppins"
  },

  button:{
    backgroundColor:colors.primary,

    paddingVertical:15,

    borderRadius:radius.medium,

    alignItems:"center"
  },

  buttonPressed:{
    opacity:0.9,
    transform:[{ scale:0.98 }]
  },

  buttonText:{
    color:colors.white,

    fontSize:fonts.button,

    fontFamily:"PoppinsBold"
  }

});
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView
} from "react-native";

import {
  SafeAreaView
} from "react-native-safe-area-context";

import {
  MaterialIcons
} from "@expo/vector-icons";

import {
  router,
  useLocalSearchParams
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

  "Mire directamente a la cámara",

  "Evite lentes o accesorios",

  "Mantenga buena iluminación",

  "No cubra su rostro"

];

export default function SelfieInfo() {

  const params = useLocalSearchParams();

  return (

    <SafeAreaView style={styles.safe}>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >

        {/* ICONO */}

        <View style={styles.iconCircle}>

          <MaterialIcons
            name="face"
            size={55}
            color={colors.primary}
          />

        </View>

        {/* TÍTULO */}

        <Text
          style={styles.title}
          allowFontScaling={false}
        >
          Verificación facial
        </Text>

        {/* DESCRIPCIÓN */}

        <Text
          style={styles.description}
          allowFontScaling={false}
        >
          Necesitamos una selfie para validar
          que el rostro coincida con el documento.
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
                style={styles.item}
                allowFontScaling={false}
              >
                {item}
              </Text>

            </View>

          ))}

        </View>

        {/* PRIVACIDAD */}

        <Text
          style={styles.privacy}
          allowFontScaling={false}
        >
          La fotografía será utilizada
          únicamente para verificación
          de identidad.
        </Text>

        {/* BOTÓN */}

        <Pressable
          style={({pressed}) => [
            styles.button,
            pressed && styles.buttonPressed
          ]}
          onPress={() =>
            router.replace({
              pathname:"/login-face" as any,
              params
            })
          }
        >

          <Text
            style={styles.buttonText}
            allowFontScaling={false}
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
    paddingHorizontal:spacing.lg,
    paddingVertical:spacing.xl,
    justifyContent:"center"
  },

  iconCircle:{
    width:95,
    height:95,

    borderRadius:50,

    backgroundColor:"#eef8f0",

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

    lineHeight:20,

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

    fontSize:fonts.text,

    fontFamily:"Poppins"
  },

  privacy:{
    textAlign:"center",

    color:colors.lightText,

    fontSize:fonts.small,

    lineHeight:18,

    marginBottom:spacing.xl,

    fontFamily:"Poppins"
  },

  button:{
    backgroundColor:colors.primary,

    paddingVertical:14,

    borderRadius:radius.medium,

    alignItems:"center"
  },

  buttonPressed:{
    opacity:0.9,
    transform:[{scale:0.98}]
  },

  buttonText:{
    color:colors.white,

    fontSize:fonts.button,

    fontFamily:"PoppinsBold"
  }

});
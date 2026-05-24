import {
  View,
  Text,
  StyleSheet,
  Pressable
} from "react-native";

import {
  MaterialIcons
} from "@expo/vector-icons";

import {
  useRouter
} from "expo-router";

import {
  colors
} from "../styles/colors";

import {
  fonts,
  spacing
} from "../styles/theme";

export default function Header({
  title,
  back = false
}: any) {

  const router = useRouter();

  return (

    <View style={styles.container}>

      {/* BOTÓN ATRÁS */}

      {
        back && (

          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >

            <MaterialIcons
              name="arrow-back"
              size={24}
              color="#fff"
            />

          </Pressable>

        )
      }

      {/* TÍTULO */}

      <Text
        allowFontScaling={false}
        style={styles.title}
      >
        {title}
      </Text>

    </View>

  );

}

const styles = StyleSheet.create({

  container:{
    width:"100%",
    height:60,

    backgroundColor:colors.primary,

    flexDirection:"row",
    alignItems:"center",
    justifyContent:"center",

    paddingHorizontal:spacing.md
  },

  backButton:{
    position:"absolute",
    left:15,
    zIndex:10
  },

  title:{
    color:"#fff",
    fontSize:fonts.subtitle,
    fontFamily:"PoppinsBold"
  }

});
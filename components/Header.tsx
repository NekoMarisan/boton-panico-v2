import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  StatusBar
} from "react-native";

import {
  SafeAreaView
} from "react-native-safe-area-context";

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

    <SafeAreaView
      edges={["top"]}
      style={styles.safe}
    >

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

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safe:{
    backgroundColor:colors.primary
  },

  container:{
    width:"100%",

    height:65,

    backgroundColor:colors.primary,

    flexDirection:"row",

    alignItems:"center",

    justifyContent:"center",

    paddingHorizontal:spacing.md,

    paddingTop:
      Platform.OS === "android"
        ? StatusBar.currentHeight
        : 0
  },

  backButton:{
    position:"absolute",

    left:15,

    bottom:18,

    zIndex:10
  },

  title:{
    color:"#fff",

    fontSize:fonts.subtitle,

    fontFamily:"PoppinsBold",

    marginTop:
      Platform.OS === "android"
        ? 8
        : 0
  }

});
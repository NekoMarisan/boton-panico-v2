import {
  Text,
  StyleSheet,
  Pressable,
  View
} from "react-native";

import {
  MaterialIcons
} from "@expo/vector-icons";

export default function ServiceCard({
  icon,
  title,
  subtitle,
  onPress
}: any){

  return(

    <Pressable
      style={({pressed}) => [
        styles.card,
        pressed && styles.cardPressed
      ]}
      onPress={onPress}
    >

      {/* ICONO */}

      <View style={styles.iconContainer}>

        <MaterialIcons
          name={icon}
          size={32}
          color="#d32f2f"
        />

      </View>

      {/* TÍTULO */}

      <Text
        style={styles.title}
        allowFontScaling={false}
        numberOfLines={2}
      >
        {title}
      </Text>

      {/* SUBTÍTULO */}

      <Text
        style={styles.subtitle}
        allowFontScaling={false}
        numberOfLines={2}
      >
        {subtitle}
      </Text>

    </Pressable>

  );

}

const styles = StyleSheet.create({

  card:{
    width:"90%",

    justifyContent:"center",
    alignItems:"center",

    backgroundColor:"#fff",

    paddingVertical:14,
    paddingHorizontal:12,

    borderRadius:14,

    marginBottom:10,

    elevation:3,

    shadowColor:"#000",
    shadowOpacity:0.06,
    shadowRadius:5,

    shadowOffset:{
      width:0,
      height:2
    }
  },

  cardPressed:{
    backgroundColor:"#f5f5f5",
    transform:[{scale:0.97}]
  },

  iconContainer:{
    width:52,
    height:52,

    borderRadius:14,

    backgroundColor:"#fff1f1",

    justifyContent:"center",
    alignItems:"center",

    marginBottom:8
  },

  title:{
    fontSize:14,
    color:"#111",
    marginTop:2,
    textAlign:"center",

    fontFamily:"PoppinsBold"
  },

  subtitle:{
    fontSize:11,
    color:"#666",
    textAlign:"center",
    marginTop:2,
    lineHeight:16,

    fontFamily:"Poppins"
  }

});
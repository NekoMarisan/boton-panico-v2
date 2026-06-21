import {
  Text,
  StyleSheet,
  Pressable,
  View
} from "react-native";

import {
  MaterialIcons
} from "@expo/vector-icons";

export default function TopButton({
  icon,
  title,
  onPress
}: any) {

  return (

    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && { opacity: 0.8, transform: [{ scale: 0.96 }] }
      ]}
      onPress={onPress}
    >

      <View style={styles.iconContainer}>
        <MaterialIcons
          name={icon}
          size={22}
          color="#0b5f1b"
        />
      </View>

      <Text
        style={styles.text}
        allowFontScaling={false}
        numberOfLines={2}
      >
        {title}
      </Text>

    </Pressable>

  );

}

const styles = StyleSheet.create({

  button: {
    width:           "23%",
    aspectRatio:     1,
    backgroundColor: "#fff",
    borderRadius:    14,
    justifyContent:  "center",
    alignItems:      "center",
    padding:         4,
    elevation:       3,
    shadowColor:     "#000",
    shadowOpacity:   0.08,
    shadowRadius:    6,
    shadowOffset: {
      width:  0,
      height: 2
    }
  },

  iconContainer: {
    width:           "58%",
    aspectRatio:     1,
    borderRadius:    999,
    backgroundColor: "#eef8f0",
    justifyContent:  "center",
    alignItems:      "center",
    marginBottom:    4
  },

  text: {
    fontSize:   9.5,
    textAlign:  "center",
    color:      "#333",
    lineHeight: 13,
    fontFamily: "Poppins"
  }

});
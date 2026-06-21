import {
  Pressable,
  Text,
  StyleSheet
} from "react-native";

import { colors } from "../styles/colors";
import { fonts, radius } from "../styles/theme";

export default function ButtonPrimary({
  title,
  onPress
}: any) {

  return (

    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && { opacity: 0.85 }
      ]}
      onPress={onPress}
    >

      <Text
        style={styles.text}
        allowFontScaling={false}
      >
        {title}
      </Text>

    </Pressable>

  );

}

const styles = StyleSheet.create({

  button: {
    backgroundColor: colors.primary,
    padding:         15,
    borderRadius:    radius.medium,
    alignItems:      "center"
  },

  text: {
    color:      colors.white,
    fontSize:   fonts.button,
    fontFamily: "PoppinsBold"
  }

});
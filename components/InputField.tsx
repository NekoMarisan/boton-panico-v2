import {
  View,
  Text,
  TextInput,
  StyleSheet
} from "react-native";

import { colors } from "../styles/colors";
import { fonts, spacing, radius } from "../styles/theme";

export default function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  maxLength
}: any) {

  return (

    <View style={styles.container}>

      <Text
        style={styles.label}
        allowFontScaling={false}
      >
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#aaa"
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        maxLength={maxLength}
        allowFontScaling={false}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    marginBottom: spacing.md
  },

  label: {
    marginBottom: spacing.xs,
    fontSize:     fonts.small,
    color:        colors.text,
    fontFamily:   "PoppinsBold"
  },

  input: {
    borderWidth:     1,
    borderColor:     "#ddd",
    borderRadius:    radius.medium,
    padding:         12,
    fontSize:        fonts.text,
    color:           colors.text,
    fontFamily:      "Poppins",
    backgroundColor: "#fafafa"
  }

});
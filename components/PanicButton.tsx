import {
  useEffect,
  useRef
} from "react";

import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated
} from "react-native";

export default function PanicButton({
  onPressIn,
  onPressOut,
  grabando
}: any) {

  const scale =
    useRef(new Animated.Value(1)).current;

  const animationRef =
    useRef<any>(null);

  // INICIAR ANIMACIÓN

  const iniciarAnimacion = () => {

    animationRef.current =
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue:         1.12,
            duration:        800,
            useNativeDriver: true
          }),
          Animated.timing(scale, {
            toValue:         1,
            duration:        800,
            useNativeDriver: true
          })
        ])
      );

    animationRef.current.start();

  };

  // DETENER ANIMACIÓN

  const detenerAnimacion = () => {

    if (animationRef.current) {
      animationRef.current.stop();
    }

    scale.setValue(1);

  };

  // ✅ CORREGIDO: animar mientras graba, detener al soltar
  useEffect(() => {

    if (grabando) {
      iniciarAnimacion();
    } else {
      detenerAnimacion();
    }

    return () => {
      detenerAnimacion();
    };

  }, [grabando]);

  return (

    <Animated.View
      style={[
        styles.outerCircle,
        { transform: [{ scale }] }
      ]}
    >

      <TouchableOpacity
        style={[
          styles.innerCircle,
          grabando && styles.recording
        ]}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={0.85}
      >

        <Text
          style={styles.text}
          allowFontScaling={false}
        >
          {grabando ? "GRABANDO..." : "EMERGENCIA"}
        </Text>

        <Text
          style={styles.subText}
          allowFontScaling={false}
        >
          {grabando ? "Suelte para enviar" : "Mantenga pulsado"}
        </Text>

      </TouchableOpacity>

    </Animated.View>

  );

}

const styles = StyleSheet.create({

  outerCircle: {
    width:           240,
    height:          240,
    borderRadius:    120,
    backgroundColor: "#ffd6d6",
    justifyContent:  "center",
    alignItems:      "center"
  },

  innerCircle: {
    width:           180,
    height:          180,
    borderRadius:    90,
    backgroundColor: "#E53935",
    justifyContent:  "center",
    alignItems:      "center",
    elevation:       10,
    shadowColor:     "#000",
    shadowOpacity:   0.3,
    shadowRadius:    10
  },

  recording: {
    backgroundColor: "#B71C1C"
  },

  text: {
    color:        "#fff",
    fontSize:     20,
    marginBottom: 6,
    fontFamily:   "PoppinsBold"
  },

  subText: {
    color:      "#fff",
    fontSize:   13,
    opacity:    0.9,
    fontFamily: "Poppins"
  }

});
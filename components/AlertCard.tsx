import {
  View,
  Text,
 StyleSheet
} from "react-native";

import {
  colors
} from "../styles/colors";

import {
  fonts,
  spacing,
  radius,
  shadows
} from "../styles/theme";

export default function AlertCard({ alerta }: any){

  // COLOR DEL ESTADO

  function estadoColor(){

    switch(alerta.estado){

      case "verificacion":
        return "#FFD54F";

      case "patrulla":
        return "#64B5F6";

      case "intervencion":
        return "#81C784";

      case "rechazada":
        return "#E57373";

      default:
        return "#BDBDBD";

    }

  }

  // TEXTO DEL ESTADO

  function estadoTexto(){

    switch(alerta.estado){

      case "verificacion":
        return "Verificación";

      case "patrulla":
        return "Patrulla asignada";

      case "intervencion":
        return "Resuelto";

      case "rechazada":
        return "Rechazada";

      default:
        return "Pendiente";

    }

  }

  return(

    <View style={styles.card}>

      {/* HEADER */}

      <View style={styles.header}>

        <Text
          style={styles.id}
          allowFontScaling={false}
        >
          {alerta.id}
        </Text>

        <View
          style={[
            styles.estadoBox,
            {
              backgroundColor:
                estadoColor()
            }
          ]}
        >

          <Text
            style={styles.estadoText}
            allowFontScaling={false}
          >
            {estadoTexto()}
          </Text>

        </View>

      </View>

      {/* FECHA */}

      <Text
        style={styles.fecha}
        allowFontScaling={false}
      >
        {alerta.fecha}
      </Text>

      {/* TIPO */}

      <Text
        style={styles.text}
        allowFontScaling={false}
      >

        <Text style={styles.bold}>
          Tipo:
        </Text>

        {" "}
        {alerta.tipo}

      </Text>

      {/* DESCRIPCIÓN */}

      <Text
        style={styles.text}
        allowFontScaling={false}
      >

        <Text style={styles.bold}>
          Descripción:
        </Text>

        {" "}
        {alerta.descripcion}

      </Text>

      {/* UBICACIÓN */}

      <Text
        style={styles.text}
        allowFontScaling={false}
      >

        <Text style={styles.bold}>
          Ubicación:
        </Text>

        {" "}
        {alerta.ubicacion}

      </Text>

    </View>

  );

}

const styles = StyleSheet.create({

  card:{
    backgroundColor:colors.white,

    borderRadius:radius.medium,

    padding:spacing.md,

    marginBottom:spacing.md,

    borderWidth:1,

    borderColor:"#e4e4e4",

    ...shadows.card
  },

  header:{
    flexDirection:"row",

    justifyContent:"space-between",

    alignItems:"center",

    marginBottom:spacing.xs
  },

  id:{
    fontSize:fonts.small,

    color:colors.primary,

    fontFamily:"PoppinsBold"
  },

  fecha:{
    fontSize:11,

    color:colors.lightText,

    marginBottom:spacing.sm,

    fontFamily:"Poppins"
  },

  estadoBox:{
    paddingHorizontal:10,

    paddingVertical:4,

    borderRadius:20
  },

  estadoText:{
    fontSize:10,

    color:"#fff",

    fontFamily:"PoppinsBold"
  },

  text:{
    fontSize:fonts.small,

    color:colors.text,

    marginBottom:spacing.xs,

    lineHeight:18,

    fontFamily:"Poppins"
  },

  bold:{
    fontFamily:"PoppinsBold"
  }

});
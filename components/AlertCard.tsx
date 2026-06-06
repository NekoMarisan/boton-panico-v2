import {
  View,
  Text,
  StyleSheet
} from "react-native";

import { colors } from "../styles/colors";

import {
  fonts,
  spacing,
  radius,
  shadows
} from "../styles/theme";

export default function AlertCard({ alerta }: any) {

  // Normaliza el nombre_estado de Supabase a clave interna
  // Acepta tanto el objeto crudo de Supabase como el formato ya transformado
  const nombreEstado: string =
    alerta.estado_alerta?.nombre_estado ||  // objeto crudo de Supabase
    alerta.estado ||                         // formato ya transformado
    "";

  const clave = nombreEstado
    .toLowerCase()
    .normalize("NFD")                        // quita tildes
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  // COLOR DEL ESTADO
  function estadoColor() {
    if (clave.includes("verificacion") || clave.includes("verificación"))
      return "#FFD54F";
    if (clave.includes("intervencion") || clave.includes("intervención"))
      return "#64B5F6";
    if (clave.includes("atendido"))
      return "#81C784";
    if (clave.includes("desestimado") || clave.includes("rechazada") || clave.includes("rechazado"))
      return "#E57373";
    if (clave.includes("pendiente"))
      return "#BDBDBD";
    return "#BDBDBD";
  }

  // TEXTO DEL ESTADO
  function estadoTexto() {
    if (clave.includes("verificacion") || clave.includes("verificación"))
      return "Verificación";
    if (clave.includes("intervencion") || clave.includes("intervención"))
      return "Intervención";
    if (clave.includes("atendido"))
      return "Atendido";
    if (clave.includes("desestimado"))
      return "Desestimado";
    if (clave.includes("rechazada") || clave.includes("rechazado"))
      return "Rechazada";
    if (clave.includes("pendiente"))
      return "Pendiente";
    return nombreEstado || "Pendiente";
  }

  // Campos — soporta tanto objeto crudo como transformado
  const id        = alerta.codigo_alerta || alerta.id        || "—";
  const fecha     = alerta.fecha_hora
    ? new Date(alerta.fecha_hora).toLocaleString("es-BO")
    : alerta.fecha || "—";
  const tipo      = alerta.categoria     || alerta.tipo      || "—";
  const descripcion = alerta.descripcion || "—";
  const ubicacion = alerta.ubicacion     || "Sin ubicación";

  return (

    <View style={styles.card}>

      {/* HEADER */}
      <View style={styles.header}>

        <Text style={styles.id} allowFontScaling={false}>
          {id}
        </Text>

        <View style={[styles.estadoBox, { backgroundColor: estadoColor() }]}>
          <Text style={styles.estadoText} allowFontScaling={false}>
            {estadoTexto()}
          </Text>
        </View>

      </View>

      {/* FECHA */}
      <Text style={styles.fecha} allowFontScaling={false}>
        {fecha}
      </Text>

      {/* TIPO */}
      <Text style={styles.text} allowFontScaling={false}>
        <Text style={styles.bold}>Tipo: </Text>{tipo}
      </Text>

      {/* DESCRIPCIÓN */}
      <Text style={styles.text} allowFontScaling={false}>
        <Text style={styles.bold}>Descripción: </Text>{descripcion}
      </Text>

      {/* UBICACIÓN */}
      <Text style={styles.text} allowFontScaling={false}>
        <Text style={styles.bold}>Ubicación: </Text>{ubicacion}
      </Text>

    </View>

  );

}

const styles = StyleSheet.create({

  card: {
    backgroundColor: colors.white,
    borderRadius:    radius.medium,
    padding:         spacing.md,
    marginBottom:    spacing.md,
    borderWidth:     1,
    borderColor:     "#e4e4e4",
    ...shadows.card
  },

  header: {
    flexDirection:  "row",
    justifyContent: "space-between",
    alignItems:     "center",
    marginBottom:   spacing.xs
  },

  id: {
    fontSize:   fonts.small,
    color:      colors.primary,
    fontFamily: "PoppinsBold"
  },

  fecha: {
    fontSize:     11,
    color:        colors.lightText,
    marginBottom: spacing.sm,
    fontFamily:   "Poppins"
  },

  estadoBox: {
    paddingHorizontal: 10,
    paddingVertical:   4,
    borderRadius:      20
  },

  estadoText: {
    fontSize:   10,
    color:      "#fff",
    fontFamily: "PoppinsBold"
  },

  text: {
    fontSize:     fonts.small,
    color:        colors.text,
    marginBottom: spacing.xs,
    lineHeight:   18,
    fontFamily:   "Poppins"
  },

  bold: {
    fontFamily: "PoppinsBold"
  }

});
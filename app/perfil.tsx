import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";

import {
  useEffect,
  useState
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import Header from "../components/Header";

type Usuario = {
  nombre:string
  ci:string
  celular:string
  email?:string
  fotoCI?:string
  selfie?:string
}

export default function Perfil(){

  const [usuario,setUsuario] =
    useState<Usuario | null>(null);

  useEffect(()=>{

    cargarUsuario();

  },[]);

  const cargarUsuario = async () => {

    try {

      const datos =
        await AsyncStorage.getItem("usuarioDatos");

      if(!datos) return;

      const usuarioGuardado =
        JSON.parse(datos);

      const usuarioFormateado = {

        nombre:
          usuarioGuardado.nombre ||
          usuarioGuardado.nombre_completo,

        ci:
          usuarioGuardado.ci,

        celular:
          usuarioGuardado.celular,

        email:
          usuarioGuardado.email,

        fotoCI:
          usuarioGuardado.fotoCI ||
          usuarioGuardado.foto_ci,

        selfie:
          usuarioGuardado.selfie

      };

      setUsuario(usuarioFormateado);

    } catch (error) {

      console.log(error);

    }

  };

  return(

    <View style={styles.safeArea}>

      {/* HEADER */}

      <Header
        title="PERFIL DE USUARIO"
        back
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >

        {usuario && (

          <>

            {/* PERFIL */}

            <View style={styles.card}>

              {usuario.selfie && (

                <Image
                  source={{uri:usuario.selfie}}
                  style={styles.avatar}
                />

              )}

              <Text
                style={styles.name}
                allowFontScaling={false}
              >
                {usuario.nombre}
              </Text>

              <View style={styles.infoContainer}>

                <Text
                  style={styles.label}
                  allowFontScaling={false}
                >
                  Carnet de identidad
                </Text>

                <Text
                  style={styles.info}
                  allowFontScaling={false}
                >
                  {usuario.ci}
                </Text>

              </View>

              <View style={styles.infoContainer}>

                <Text
                  style={styles.label}
                  allowFontScaling={false}
                >
                  Celular
                </Text>

                <Text
                  style={styles.info}
                  allowFontScaling={false}
                >
                  {usuario.celular}
                </Text>

              </View>

              <View style={styles.infoContainer}>

                <Text
                  style={styles.label}
                  allowFontScaling={false}
                >
                  Correo electrónico
                </Text>

                <Text
                  style={styles.info}
                  allowFontScaling={false}
                >
                  {
                    usuario.email ||
                    "No registrado"
                  }
                </Text>

              </View>

            </View>

            {/* DOCUMENTO */}

            {usuario.fotoCI && (

              <View style={styles.section}>

                <Text
                  style={styles.sectionTitle}
                  allowFontScaling={false}
                >
                  Documento de identidad
                </Text>

                <Image
                  source={{uri:usuario.fotoCI}}
                  style={styles.image}
                />

              </View>

            )}

          </>

        )}

      </ScrollView>

    </View>

  );

}

const styles = StyleSheet.create({

  safeArea:{
    flex:1,
    backgroundColor:"#f5f5f5"
  },

  container:{
    padding:18,
    paddingBottom:40
  },

  card:{
    backgroundColor:"#fff",

    borderRadius:22,

    paddingVertical:28,
    paddingHorizontal:20,

    alignItems:"center",

    marginBottom:25,

    elevation:4,

    shadowColor:"#000",
    shadowOpacity:0.08,
    shadowRadius:8,

    shadowOffset:{
      width:0,
      height:2
    }
  },

  avatar:{
    width:120,
    height:120,

    borderRadius:60,

    marginBottom:18,

    borderWidth:4,
    borderColor:"#0b5f1b"
  },

  name:{
    fontSize:22,
    color:"#111",
    marginBottom:24,

    fontFamily:"PoppinsBold"
  },

  infoContainer:{
    width:"100%",

    backgroundColor:"#f8f8f8",

    borderRadius:14,

    padding:14,

    marginBottom:12
  },

  label:{
    fontSize:13,
    color:"#777",
    marginBottom:4,

    fontFamily:"Poppins"
  },

  info:{
    fontSize:15,
    color:"#222",

    fontFamily:"PoppinsBold"
  },

  section:{
    backgroundColor:"#fff",

    borderRadius:22,

    padding:18,

    elevation:4,

    shadowColor:"#000",
    shadowOpacity:0.08,
    shadowRadius:8,

    shadowOffset:{
      width:0,
      height:2
    }
  },

  sectionTitle:{
    fontSize:18,
    color:"#111",

    marginBottom:16,

    fontFamily:"PoppinsBold"
  },

  image:{
    width:"100%",
    aspectRatio:1.6,

    borderRadius:16,

    resizeMode:"cover"
  }

});
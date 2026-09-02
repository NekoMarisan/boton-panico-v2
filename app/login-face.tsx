import {
  View,
  StyleSheet,
  Pressable,
  Text
} from "react-native";

import {
  CameraView,
  useCameraPermissions
} from "expo-camera";

import {
  useRef
} from "react";

import {
  router,
  useLocalSearchParams
} from "expo-router";

export default function LoginFace() {

  // DATOS RECIBIDOS

  const params = useLocalSearchParams();

  const nombre =
    typeof params.nombre === "string"
      ? params.nombre
      : "";

  const ci =
    typeof params.ci === "string"
      ? params.ci
      : "";

  const fotoCI =
    typeof params.fotoCI === "string"
      ? params.fotoCI
      : "";

  // CÁMARA

  const [permission, requestPermission] =
    useCameraPermissions();

  const cameraRef = useRef<any>(null);

  // TOMAR SELFIE

  const tomarSelfie = async () => {

    if(!cameraRef.current) return;

    try {

      const photo =
        await cameraRef.current.takePictureAsync({
          quality:1,
          skipProcessing:true
        });

      console.log("Selfie:", photo.uri);

      // IR A REGISTER

      router.replace({
        pathname:"/register" as any,
        params:{
          nombre,
          ci,
          fotoCI,
          selfie:photo.uri
        }
      });

    } catch (error) {

      console.log(error);

    }

  };

  // PERMISOS

  if(!permission){

    return (
      <View style={styles.center}>
        <Text style={styles.loading}>
          Cargando cámara...
        </Text>
      </View>
    );

  }

  if(!permission.granted){

    return (

      <View style={styles.center}>

        <Text style={styles.permissionTitle}>
          Permiso de cámara requerido
        </Text>

        <Pressable
          style={styles.permissionButton}
          onPress={requestPermission}
        >

          <Text style={styles.permissionButtonText}>
            CONCEDER PERMISO
          </Text>

        </Pressable>

      </View>

    );

  }

  // INTERFAZ

  return (

    <View style={styles.container}>

      {/* CÁMARA */}

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
        facing="front"
      />

      {/* OVERLAY */}

      <View style={styles.overlay}>

        {/* OSCURECER ARRIBA */}

        <View style={styles.topOverlay}/>

        {/* CENTRO */}

        <View style={styles.middleRow}>

          <View style={styles.sideOverlay}/>

          {/* MARCO */}

          <View style={styles.faceFrame}/>

          <View style={styles.sideOverlay}/>

        </View>

        {/* ABAJO */}

        <View style={styles.bottomOverlay}>

          <Pressable
            style={styles.captureButton}
            onPress={tomarSelfie}
          >

            <View style={styles.captureInner}/>

          </Pressable>

        </View>

      </View>

    </View>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#000"
  },

  center:{
    flex:1,
    justifyContent:"center",
    alignItems:"center",
    backgroundColor:"#fff",
    padding:25
  },

  loading:{
    fontSize:16,
    color:"#333",
    fontFamily:"Poppins"
  },

  permissionTitle:{
    fontSize:18,
    color:"#111",
    marginBottom:20,
    textAlign:"center",
    fontFamily:"PoppinsBold"
  },

  permissionButton:{
    backgroundColor:"#0b5f1b",
    paddingHorizontal:30,
    paddingVertical:15,
    borderRadius:14
  },

  permissionButtonText:{
    color:"#fff",
    fontSize:15,
    fontFamily:"PoppinsBold"
  },

  overlay:{
    flex:1
  },

  topOverlay:{
    flex:1,
    backgroundColor:"rgba(0,0,0,0.55)"
  },

  middleRow:{
    flexDirection:"row",
    alignItems:"center",
    justifyContent:"center"
  },

  sideOverlay:{
    flex:1,
    height:280,
    backgroundColor:"rgba(0,0,0,0.55)"
  },

  faceFrame:{
    width:280,
    height:280,
    borderRadius:140,
    borderWidth:4,
    borderColor:"#ffffff",
    backgroundColor:"transparent"
  },

  bottomOverlay:{
    flex:1,
    backgroundColor:"rgba(0,0,0,0.55)",
    justifyContent:"center",
    alignItems:"center"
  },

  captureButton:{
    width:90,
    height:90,
    borderRadius:45,
    borderWidth:5,
    borderColor:"#fff",
    justifyContent:"center",
    alignItems:"center"
  },

  captureInner:{
    width:68,
    height:68,
    borderRadius:34,
    backgroundColor:"#fff"
  }

});
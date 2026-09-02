import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions
} from "react-native";

import {
  CameraView,
  useCameraPermissions
} from "expo-camera";

import { useRef } from "react";

import {
  router
} from "expo-router";

import * as ImageManipulator from "expo-image-manipulator";

const { width, height } = Dimensions.get("window");

export default function ScanDni() {

  const [permission, requestPermission] =
    useCameraPermissions();

  const cameraRef = useRef<any>(null);

  // TAMAÑO DEL MARCO
  const FRAME_WIDTH = 320;
  const FRAME_HEIGHT = 200;

  // POSICIÓN CENTRADA
  const frameX = (width - FRAME_WIDTH) / 2;
  const frameY = (height - FRAME_HEIGHT) / 2;

  // TOMAR FOTO
  const tomarFoto = async () => {

    if(!cameraRef.current) return;

    try {

      // FOTO ORIGINAL
      const photo =
        await cameraRef.current.takePictureAsync({
          quality:1
        });

      // MEDIDAS REALES FOTO
      const photoWidth = photo.width;
      const photoHeight = photo.height;

      // ESCALA PANTALLA -> FOTO
      const scaleX = photoWidth / width;
      const scaleY = photoHeight / height;

      // RECORTAR SOLO EL MARCO
      const cropped =
        await ImageManipulator.manipulateAsync(
          photo.uri,
          [
            {
              crop:{
                originX: frameX * scaleX,
                originY: frameY * scaleY,
                width: FRAME_WIDTH * scaleX,
                height: FRAME_HEIGHT * scaleY
              }
            }
          ],
          {
            compress:1,
            format:ImageManipulator.SaveFormat.JPEG
          }
        );

      console.log("Foto recortada:", cropped.uri);

      // OCR SIMULADO
      const datos = {
        nombre:"",
        ci:""
      };

      // IR A SELFIE
      router.replace({
        pathname:"/selfie-info" as any,
        params:{
          nombre:datos.nombre,
          ci:datos.ci,
          fotoCI:cropped.uri
        }
      });

    } catch (error) {

      console.log(error);

    }

  };

  // PERMISOS
  if(!permission){

    return (
      <Text>
        Cargando cámara...
      </Text>
    );

  }

  if(!permission.granted){

    return (

      <View style={styles.center}>

        <Text>
          Necesitamos permiso para usar la cámara
        </Text>

        <Pressable onPress={requestPermission}>

          <Text style={styles.permissionText}>
            Conceder permiso
          </Text>

        </Pressable>

      </View>

    );

  }

  return (

    <View style={styles.container}>

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
      />

      {/* OSCURECER PANTALLA */}

      <View style={styles.overlay}>

        {/* ARRIBA */}
        <View style={styles.topOverlay} />

        {/* CENTRO */}
        <View style={styles.middleRow}>

          <View style={styles.sideOverlay} />

          <View style={styles.scanFrame} />

          <View style={styles.sideOverlay} />

        </View>

        {/* ABAJO */}
        <View style={styles.bottomOverlay} />

      </View>

      {/* BOTÓN */}

      <View style={styles.bottomContainer}>

        <Pressable
          style={styles.button}
          onPress={tomarFoto}
        >

          <Text style={styles.buttonText}>
            CAPTURAR
          </Text>

        </Pressable>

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
    alignItems:"center"
  },

  permissionText:{
    color:"#0b5f1b",
    marginTop:10,
    fontWeight:"bold"
  },

  overlay:{
    flex:1
  },

  topOverlay:{
    flex:1,
    backgroundColor:"rgba(0,0,0,0.65)"
  },

  middleRow:{
    flexDirection:"row",
    height:200
  },

  sideOverlay:{
    flex:1,
    backgroundColor:"rgba(0,0,0,0.65)"
  },

  bottomOverlay:{
    flex:1,
    backgroundColor:"rgba(0,0,0,0.65)"
  },

  scanFrame:{
    width:320,
    borderWidth:3,
    borderColor:"#00ff88",
    borderRadius:18,
    backgroundColor:"transparent"
  },

  bottomContainer:{
    position:"absolute",
    bottom:60,
    width:"100%",
    alignItems:"center"
  },

  button:{
    backgroundColor:"#0b5f1b",
    paddingHorizontal:45,
    paddingVertical:16,
    borderRadius:14
  },

  buttonText:{
    color:"#fff",
    fontWeight:"bold",
    fontSize:16,
    fontFamily:"PoppinsBold"
  }

});
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";

import {
  useEffect,
  useState
} from "react";

import {
  MaterialIcons
} from "@expo/vector-icons";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router } from "expo-router";

import { supabase } from "../services/supabase";

import AlertCard from "../components/AlertCard";

import { colors } from "../styles/colors";

import {
  fonts,
  spacing
} from "../styles/theme";

export default function Historial(){

  const [filtro,setFiltro] =
    useState("todas");

  const [alertas,setAlertas] =
    useState<any[]>([]);

  const [loading,setLoading] =
    useState(true);

  // CARGAR ALERTAS

  const cargarAlertas = async () => {

    try {

      const id_usuario =
        await AsyncStorage.getItem("id_usuario");

      if(!id_usuario){

        setLoading(false);

        return;

      }

      const { data,error } =
        await supabase
          .from("alerta")
          .select(`
            *,
            estado_alerta (
              nombre_estado
            )
          `)
          .eq(
            "id_usuario",
            Number(id_usuario)
          )
          .order(
            "id_alerta",
            { ascending:false }
          );

      if(error){

        console.log(error);

        setLoading(false);

        return;

      }

      setAlertas(data || []);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  useEffect(()=>{

    cargarAlertas();

  },[]);

  // FILTRO

  const alertasFiltradas =

    filtro === "todas"

    ? alertas

    : alertas.filter(
        item =>
          item.estado_alerta?.nombre_estado
            ?.toLowerCase() === filtro
      );

  return(

    <SafeAreaView style={styles.safe}>

      {/* HEADER */}

      <View style={styles.headerBar}>

        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >

          <MaterialIcons
            name="arrow-back"
            size={22}
            color={colors.white}
          />

        </Pressable>

        <Text
          style={styles.headerTitle}
          allowFontScaling={false}
        >
          HISTORIAL
        </Text>

        <View style={{ width:22 }} />

      </View>

      {/* FILTROS */}

      <View style={styles.filtersContainer}>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >

          {
            [
              "Todas",
              "Verificación",
              "Intervención",
              "Atendido",
              "Desestimado"
            ].map((item,index)=>(

              <Pressable
                key={index}
                style={[
                  styles.filter,
                  filtro === item &&
                  styles.filterActive
                ]}
                onPress={() =>
                  setFiltro(item)
                }
              >

                <Text
                  style={[
                    styles.filterText,
                    filtro === item &&
                    styles.filterTextActive
                  ]}
                  allowFontScaling={false}
                >

                  {item}

                </Text>

              </Pressable>

            ))
          }

        </ScrollView>

      </View>

      {/* LISTA */}

      {
        loading ? (

          <View style={styles.loading}>

            <ActivityIndicator
              size="large"
              color={colors.primary}
            />

          </View>

        ) : (

          <ScrollView
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
          >

            {
              alertasFiltradas.length === 0 ? (

                <View style={styles.empty}>

                  <MaterialIcons
                    name="history"
                    size={50}
                    color="#bbb"
                  />

                  <Text
                    style={styles.emptyText}
                    allowFontScaling={false}
                  >
                    No existen alertas registradas
                  </Text>

                </View>

              ) : (

                alertasFiltradas.map((item,index)=>(

                  <AlertCard
                    key={index}
                    alerta={item}
                  />

                ))

              )
            }

          </ScrollView>

        )
      }

    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  safe:{
    flex:1,
    backgroundColor:colors.background
  },

  headerBar:{
    height:58,
    backgroundColor:colors.primary,

    flexDirection:"row",
    alignItems:"center",
    justifyContent:"space-between",

    paddingHorizontal:spacing.md
  },

  backButton:{
    padding:4
  },

  headerTitle:{
    color:colors.white,

    fontSize:fonts.text,

    fontFamily:"PoppinsBold"
  },

  filtersContainer:{
    backgroundColor:colors.white,

    borderBottomWidth:1,
    borderBottomColor:"#eee"
  },

  filters:{
    paddingHorizontal:spacing.sm,
    paddingVertical:spacing.sm,
    gap:8
  },

  filter:{
    borderWidth:1,
    borderColor:colors.primary,

    borderRadius:20,

    paddingVertical:6,
    paddingHorizontal:14
  },

  filterActive:{
    backgroundColor:colors.primary
  },

  filterText:{
    color:colors.primary,

    fontSize:fonts.small,

    fontFamily:"Poppins"
  },

  filterTextActive:{
    color:colors.white,

    fontFamily:"PoppinsBold"
  },

  container:{
    padding:spacing.md,
    paddingBottom:spacing.xl
  },

  loading:{
    flex:1,
    justifyContent:"center",
    alignItems:"center"
  },

  empty:{
    marginTop:80,
    alignItems:"center"
  },

  emptyText:{
    marginTop:spacing.sm,

    color:colors.lightText,

    fontSize:fonts.small,

    fontFamily:"Poppins"
  }

});
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import logo from "../../assets/images/Final-Logo.png";
import LogInIcon from "../../assets/images/LogIn-black.png";

const Flex = ({ navigation }) => {
  return (
    <View style={[styles.container, { flexDirection: "column" }]}>
      <View
        style={{ flex: 1, alignItems: "space-between", flexDirection: "row" }}
      >
        <Image style={styles.logo} source={logo} />
        <Text style={styles.title}>Trading Journal</Text>
        <Pressable onPress={() => navigation.navigate("LogIn Page")}>
          <Image style={styles.logo} source={LogInIcon} />
        </Pressable>
      </View>
      <View style={{ flex: 9, backgroundColor: "white" }}></View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 1,
  },
  logo: {
    margin: 15,
    width: 50,
    height: 50,
  },
  title: {
    fontSize: "16",
    fontWeight: "bold",
    display: "flex",
    color: "black",
    margin: 30,
  },
  image: {
    height: 65,
    width: 65,
    margin: 15,
  },
});

export default Flex;

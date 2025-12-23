import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import logo from "../../assets/images/Final-Logo.png";

const MyHoverableItem = ({ id, msg }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Pressable
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={({ pressed }) => [
        styles.button,
        isHovered && styles.buttonHovered,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.text}>{msg}</Text>
    </Pressable>
  );
};

const App = () => {
  return (
    <React.Fragment>
      <View style={[styles.container, { flexDirection: "column" }]}>
        <View
          style={{ flex: 1, alignItems: "space-between", flexDirection: "row" }}
        >
          <Image style={styles.logo} source={logo} />
          <Text style={styles.title}>Trading Journal</Text>
        </View>
      </View>
      <View
        style={[styles.container, { flexDirection: "row", marginTop: -550 }]}
      >
        <View
          style={[
            styles.box,
            { flex: 1, backgroundColor: "lightgray", justifyContent: "center" },
          ]}
        >
          <MyHoverableItem msg={"Stats"} />
        </View>
        <View
          style={[
            styles.box,
            { flex: 1, backgroundColor: "lightgray", justifyContent: "center" },
          ]}
        >
          <MyHoverableItem msg={"Trades"} />
        </View>
        <View
          style={[
            styles.box,
            { flex: 1, backgroundColor: "lightgray", justifyContent: "center" },
          ]}
        >
          <MyHoverableItem msg={"Summary"} />
        </View>
        <View
          style={[
            styles.box,
            { flex: 1, backgroundColor: "lightgray", justifyContent: "center" },
          ]}
        >
          <MyHoverableItem msg={"Trade History"} />
        </View>
      </View>
    </React.Fragment>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 8,
  },
  button: {
    padding: 10,
    borderRadius: 5,
  },
  buttonHovered: {
    backgroundColor: "gray",
  },
  buttonPressed: {
    opacity: 0.7,
  },
  text: {
    fontSize: 16,
    textAlign: "center",
  },
  box: {
    width: 50,
    height: 50,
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
});

export default App;

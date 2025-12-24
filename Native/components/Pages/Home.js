import { useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import logo from "../../assets/images/Final-Logo.png";
import LogInIcon from "../../assets/images/LogIn-black.png";

const Flex = ({ navigation }) => {
  const [showModal, setShowModal] = useState(false);
  return (
    <View style={[styles.container, { flexDirection: "column" }]}>
      <View
        style={{ flex: 1, alignItems: "space-between", flexDirection: "row" }}
      >
        <Image style={styles.logo} source={logo} />
        <Text style={styles.title}>Trading Journal</Text>
        <Pressable onPress={() => setShowModal(true)}>
          <Image style={styles.logo} source={LogInIcon} />
        </Pressable>
      </View>
      {showModal ? (
        <View>
          <Modal
            animationType="slide"
            transparent={true}
            visible={showModal}
            onRequestClose={() => {
              setShowModal(!showModal);
            }}
          >
            <View style={styles.modalView}>
              <Text style={styles.modalText}>Hello World!</Text>
              <Pressable
                style={[styles.button, styles.buttonClose]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.textStyle}>Hide Modal</Text>
              </Pressable>
            </View>
          </Modal>
        </View>
      ) : null}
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
  modalView: {
    flex: 8,
    justifyContent: "center",
    alignItems: "center",
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 35,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
  },
  buttonClose: {
    backgroundColor: "#2196F3",
    borderColor: "black",
    borderWidth: 1,
    padding: 10,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default Flex;

import { useState } from "react";
import {
  Button,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import logo from "../../assets/images/Final-Logo.png";
import LogInIcon from "../../assets/images/LogIn-black.png";

const Flex = ({ navigation }) => {
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    let formErrors = {};
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      formErrors.email = "Valid email is required";
    }
    if (!password) {
      formErrors.password = "Password is required";
    }
    return formErrors;
  };
  const handleSubmit = () => {
    const formErrors = validateForm();
    if (Object.keys(formErrors).length === 0) {
      Alert.alert("Form Submitted!", `Email: ${email}, Password: ${password}`);
      showModal(false); // Close modal on success
      setPassword("");
      setEmail("");
      setErrors({});
    } else {
      setErrors(formErrors);
    }
  };

  //UI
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
              setShowModal(false);
            }}
          >
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Fill in log in information</Text>
              <TextInput
                style={styles.input}
                placeholder="Your email"
                value={email}
                onChangeText={(e) => setEmail(e.target.value)}
                keyboardType="email-address"
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
              <TextInput
                style={styles.input}
                placeholder="Your password"
                value={password}
                onChangeText={(e) => setPassword(e.target.value)}
                keyboardType="password"
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
              <Button title="Submit" onPress={handleSubmit} />
              <Button
                title="Close"
                onPress={() => setShowModal(false)}
                color="red"
              />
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
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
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
  errorText: {
    color: "red",
    marginBottom: 10,
  },
});

export default Flex;

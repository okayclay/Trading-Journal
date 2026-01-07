import { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import logo from "../assets/images/Final-Logo.png";
import LogInIcon from "../assets/images/LogIn-black.png";

const Flex = () => {
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const auth = getAuth();
  const [createAccount, setCreateAccount] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");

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

  const handleSubmit = async () => {
    const formErrors = validateForm();
    if (Object.keys(formErrors).length === 0) {
      try {
        await signInWithEmailAndPassword(auth, email, password);

        Alert.alert(
          "Form Submitted!",
          `Email: ${email}, Password: ${password}`
        );
        showModal(false); // Close modal on success
        setPassword("");
        setEmail("");
        setErrors({});
        console.log("Form Submitted", { email, password });
      } catch (e) {
        setErrors(e.message);
        console.log(e.message);
      }
    } else {
      setErrors(formErrors);
      console.log("Validation Failed", formErrors);
    }
  };

  const handleCreateAccount = async () => {
    if (password !== confirmPassword) {
      setErrors("Passwords do not match");
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);

      showModal(false); // Close modal on success
      setPassword("");
      setEmail("");
      setErrors({});
      console.log("Account Created", { email, password });

      navigate("/dashboard");
    } catch (e) {
      setErrors(e.message);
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
                placeholder="Enter email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                style={styles.inputStyle}
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
              <TextInput
                placeholder="Enter password"
                value={password}
                onChangeText={setPassword}
                keyboardType="password"
                style={styles.inputStyle}
                secureTextEntry={true}
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
              {createAccount && (
                <TextInput
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  keyboardType="password"
                  style={styles.inputStyle}
                  secureTextEntry={true}
                />
              )}
              {!createAccount && ( //not creating an account, logging in
                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                  <Text style={styles.buttonText}>Submit</Text>
                </TouchableOpacity>
              )}
              {createAccount && ( //for creaing an account
                <TouchableOpacity
                  style={styles.button}
                  onPress={handleCreateAccount}
                >
                  <Text style={styles.buttonText}>Create Account</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.button}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.buttonText}>Close</Text>
              </TouchableOpacity>
              {!createAccount ? (
                <Pressable onPress={() => setCreateAccount(!createAccount)}>
                  <Text>Create an Account</Text>
                </Pressable>
              ) : (
                <Pressable onPress={() => setCreateAccount(!createAccount)}>
                  <Text>Already have an account? Log in</Text>
                </Pressable>
              )}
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
    display: "flex",
    color: "black",
    margin: 30,
    fontFamily: "Bold",
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
    color: "white",
    fontFamily: "Regular",
  },
  image: {
    height: 65,
    width: 65,
    margin: 15,
  },
  modalView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    margin: 20,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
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
    fontFamily: "Regular",
  },
  buttonClose: {
    backgroundColor: "#2196F3",
    borderColor: "black",
    borderWidth: 1,
    padding: 10,
  },
  textStyle: {
    color: "white",
    fontFamily: "Bold",
    textAlign: "center",
  },
  errorText: {
    color: "red",
    marginBottom: 10,
    fontFamily: "BoldItalic",
  },
  button: {
    backgroundColor: "#76489D",
    padding: 10,
    marginBottom: 5,
    borderRadius: 5,
  },
  buttonText: {
    fontFamily: "Regular",
  },
  inputStyle: {
    backgroundColor: "gray",
    borderWidth: 2,
    borderColor: "lightgray",
    marginBottom: 3,
  },
});

export default Flex;

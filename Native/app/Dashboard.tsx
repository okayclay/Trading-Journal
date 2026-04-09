import { StyleSheet, View } from "react-native";

export default function Dashboard(){
  <> 
    <View style={[styles.box, {backgroundColor: 'powderblue'}]} />
    <View style={[styles.box, {backgroundColor: 'skyblue'}]} />
    <View style={[styles.box, {backgroundColor: 'steelblue'}]} />
  </>
};

const styles = StyleSheet.create({
  box: {
    width: 50,
    height: 50,
  },
});

import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import HomeScreen from "../Home";

const {Navigator, Screen} = createStackNavigator();

export default function App()
{
  return(
    <NavigationContainer>
      <Navigator>
        <Screen name="Home" component={HomeScreen}/>
      </Navigator>
    </NavigationContainer>
  );
}
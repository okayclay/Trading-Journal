import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import Dashboard from "../Dashboard";
import HomeScreen from "../Home";

const {Navigator, Screen} = createStackNavigator();

export default function App()
{
  return(
    <NavigationContainer>
      <Navigator>
        <Screen name="Home" component={HomeScreen}/>
        <Screen name="Dashboard" component={Dashboard}/>
      </Navigator>
    </NavigationContainer>
  );
}
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import Details from "../../components/Pages/DetailsPage";
import HomeScreen from "../../components/Pages/Home";
import LogIn from "../../components/Pages/LogInPage";
import Test from "../../components/Pages/TestPage";

const {Navigator, Screen} = createStackNavigator();

export default function App()
{
  return(
    <NavigationContainer>
      <Navigator>
        <Screen name="Home" component={HomeScreen}/>
        <Screen name="Details Page" component={Details}/>
        <Screen name="Test Page" component={Test}/>
        <Screen name="LogIn Page" component={LogIn}/>
      </Navigator>
    </NavigationContainer>
  );
}
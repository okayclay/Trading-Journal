import './navbar.css'
import logo from './assets/Final-Logo.png';
import {Alert} from 'react-native';

function openPopup() 
{
  const url = "https://auth.oanda.com/u/login?state"; // Replace with your desired URL
  const windowFeatures = "left=100,top=100,width=600,height=600"; // Customize size and position

  const popupWindow = window.open(url, "popupWindowName", windowFeatures);// Check if the popup window was successfully opened

  // Optional: Check if the popup was blocked by a popup blocker
  if (!popupWindow || popupWindow.closed || typeof popupWindow.closed == 'undefined') 
  { 
    alert('Popup blocked! Please enable popups for this site.');
  }
  else
  {
    console.log("Popup opened successfully");
  }
}

export default function Navbar()
{
  return (
    <>
      <ul>
        <li><a href="#home"><img src={logo}></img></a></li>
        <button
          text="Login"
          onClick={() => Alert.alert('Login Button pressed')}/>
        {/* <li><img src={OandaLogo} onClick={openPopup}></img></li> */}
    </ul>
    </>
  )
}
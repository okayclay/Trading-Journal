import './styles/navbar.css';
import logo from './assets/Final-Logo.png';
import LogInIcon from './assets/LogIn.png';
import LogOutIcon from './assets/LogOut.png';
import {Link, useNavigate} from "react-router-dom";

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
        <li><a href="/home"><img src={logo}></img></a></li>
        <li className='right-aligned-item'><a href="/login"><img src={LogInIcon}></img></a></li>
    </ul>
    </>
  )
}
import './navbar.css'
import logo from './assets/Final-Logo.png'
import OandaLogo from './assets/oanda-logo.png'

export default function Navbar()
{
  return (
    <>
      <ul>
        <li><a href="#home"><img src={logo}></img></a></li>
        <li><a href="#news"><img src={OandaLogo}></img></a></li>
    </ul>
    </>
  )
}
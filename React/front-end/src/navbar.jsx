import './navbar.css'
import logo from './assets/Final-Logo.png'

export default function Navbar()
{
  return (
    <>
      <ul>
        <li><a href="#home"><img src={logo}></img></a></li>
        <li><a href="#news">News</a></li>
        <li class="dropdown">
          <a href="javascript:void(0)" className="dropbtn">Dropdown</a>
          <div class="dropdown-content">
            <a href="#">Link 1</a>
            <a href="#">Link 2</a>
            <a href="#">Link 3</a>
          </div>
        </li>
    </ul>
    </>
  )
}
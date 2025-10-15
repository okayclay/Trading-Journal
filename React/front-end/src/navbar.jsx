import './navbar.css'

export default function Navbar()
{
  return (
    <>
      <ul>
        <li><a href="#home">Home</a></li>
        <li><a href="#news">News</a></li>
        <li class="dropdown">
          <a href="javascript:void(0)" className="dropbtn">Dropdown</a>
          <div class="dropdown-content">
            <a href="#">Link 1</a>
            <a href="#">Link 2</a>
            <a href="#">Link 3</a>
          </div>
        </li>
        <div class="search-container">
            <form>
                <button type="submit"><i class="fas fa-search"></i><span class="text">Search</span></button>
            </form>
        </div>
    </ul>
    </>
  )
}
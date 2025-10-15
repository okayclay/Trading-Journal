import {createBrowserRouter, RouterProvider} from 'react-router-dom'

import './App.css'
import HomePage from './pages/HomePage'
import AccountPage from './pages/AccountPage'
import NotFoundPage from './pages/NotFoundPage'
import Navbar from './navbar'

const routes = [{
  path: '/',
  element: <HomePage/>,
  errorElement: <NotFoundPage/>
},
{
  path: '/account',
  element: <AccountPage/>
}]

const router = createBrowserRouter(routes);

function App() {
  return (
    <>
    <Navbar/>
    <RouterProvider router={router} />
    </>
  )
}

export default App

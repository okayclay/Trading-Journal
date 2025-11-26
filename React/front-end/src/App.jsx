import {createBrowserRouter, RouterProvider} from 'react-router-dom'

import './App.css'
import HomePage from './pages/HomePage'
import AccountPage from './pages/AccountPage'
import NotFoundPage from './pages/NotFoundPage'
import Navbar from './navbar'
import loginPage from './pages/loginPage'
import Dashboard from './pages/Dashboard'

const routes = [{
  path: '/',
  element: <HomePage/>,
  errorElement: <NotFoundPage/>
},
{
  path: '/account',
  element: <AccountPage/>
},
{
  path: '/login',
  element: <loginPage/>
},
{
  path: '/dashboard',
  element: <Dashboard/>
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

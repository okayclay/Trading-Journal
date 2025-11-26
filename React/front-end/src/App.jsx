import {createBrowserRouter, RouterProvider} from 'react-router-dom'

import './App.css'
import HomePage from './pages/HomePage'
import AccountPage from './pages/AccountPage'
import NotFoundPage from './pages/NotFoundPage'
import Navbar from './navbar'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import CreateAccountPage from './pages/CreateAccountPage'

const routes = [{
  path: '/home',
  element: <HomePage/>,
  errorElement: <NotFoundPage/>
},
{
  path: '/account',
  element: <AccountPage/>
},
{
  path: '/login',
  element: <LoginPage/>
},
{
  path: '/dashboard',
  element: <Dashboard/>
},
{
  path: '/create-account',
  element: <CreateAccountPage/>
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

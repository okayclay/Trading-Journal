import {createBrowserRouter, RouterProvider} from 'react-router-dom'

import './App.css'
import HomePage from './pages/HomePage'
import AccountPage from './pages/AccountPage'

const routes = [{
  path: '/',
  element: <HomePage/>
},
{
  path: '/account',
  element: <AccountPage/>
}]

const router = createBrowserRouter(routes);

function App() {
  return (
    <RouterProvider router={router} />
  )
}

export default App

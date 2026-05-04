import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import React from 'react'
import {Routes , Route, Navigate} from 'react-router-dom'
import First from './pages/first'
import Navbar from '../components/navbar'
import Login from './pages/Login'
import {useAppContext } from '../context/AppContext'
import Tech from '../components/Tech'
import ForgotPassword from './pages/Forgot-password'
import Society_form from '../components/society_form'
import Page from '../src/pages/page'
import MongoDBTopicsDemo from '../components/MongoDBTopicsDemo'
import UpcomingEvents from './pages/UpcomingEvents'
import Members from './pages/Members'
import Resources from './pages/Resources'
import Settings from './pages/Settings'
import Societies from './pages/Societies'
import CreateSociety from './pages/CreateSociety'
import SocietyDetail from './pages/SocietyDetail'
const App = () => {
  const {IsLogin } = useAppContext();
  // console.log(IsLogin)
  return(
    <div>
      {IsLogin&&<Navbar className="sticky top-0 left-0 right-0 z-50"/>}
      <Routes>
        <Route path="/" element={<Login/>} />
        <Route path="/home"element={<First/>}></Route>
        {/* <Route path="/Forgot-password" element={<ForgotPassword />} /> */}
        <Route path="/tech" element={<Tech/>}></Route>
        <Route path="/create_society" element={<Society_form/>}></Route>
        <Route path= "/page" element = {<Page/>}></Route>
        <Route path="/mongodb-demo" element={<MongoDBTopicsDemo/>}></Route>
        <Route path="/upcoming-events" element={<UpcomingEvents/>}></Route>
        <Route path="/members" element={<Members/>}></Route>
        <Route path="/resources" element={<Resources/>}></Route>
        <Route path="/settings" element={<Settings/>}></Route>
        {/* New Society Management Routes */}
        <Route path="/societies" element={<Societies/>}></Route>
        <Route path="/create-society" element={<CreateSociety/>}></Route>
        <Route path="/societies/:id" element={<SocietyDetail/>}></Route>
      </Routes>
    </div>
)}

export default App

import React from 'react'
import { NavLink,useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
const Navbar = () => {
    const { setIsLogin } = useAppContext();
    const navigate = useNavigate();
  return (
    <div className='sticky top-0 left-0 right-0 z-50 bg-white flex justify-between items-center p-4 shadow-md'>
      <div>
        <h1 className='text-2xl font-bold text-blue-600 hover:cursor-pointer' onClick={()=>navigate("/home")}>SocietyHub</h1>
      </div>
      <div className='flex gap-6'>
        <NavLink 
          to='/home' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Home
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>
        
        <NavLink 
          to='/page' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Overview
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>

        <NavLink 
          to='/societies' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Societies
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>

        <NavLink 
          to='/upcoming-events' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Upcoming Events
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>

        <NavLink 
          to='/members' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Members
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>

        <NavLink 
          to='/resources' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Resources
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>

        <NavLink 
          to='/settings' 
          className={({ isActive }) => 
            `relative group text-gray-700 hover:text-blue-600 transition-colors
             ${isActive ? 'text-blue-600' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              Settings
              <span className={`
                absolute left-0 bottom-0 h-0.5 bg-blue-600 
                transition-all duration-300
                ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
              `}></span>
            </>
          )}
        </NavLink>
      </div>
      <div>
        <button onClick={()=>(setIsLogin(false),navigate("/"))} className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors'>
          Logout
        </button>
      </div>
    </div>
  )
}
export default Navbar

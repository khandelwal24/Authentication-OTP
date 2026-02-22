import React from 'react'
import Navbar from '../Components/Navbar.jsx'
import Header from '../Components/Header.jsx'

const Home = () => {
  return (
    <div className='flex flex-col min-h-screen bg-[url("/bg_img.png")] bg-cover bg-center items-center justify-center'>
       <Navbar/>
       <Header/>
    </div>
  )
}

export default Home
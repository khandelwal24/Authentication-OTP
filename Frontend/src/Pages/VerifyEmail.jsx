import React, { useContext, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom';
import { assets } from '../assets/assets.js';
import axios from 'axios';
import { AppContent } from '../Context/AppContext';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';


const VerifyEmail = () => {
  const {backendUrl, isLoggedin, getUserData, userData} = useContext(AppContent);

  const navigate = useNavigate();
  const inputRefs = useRef([]);
  

  const handleInput = (e,idx)=>{
    if(e.target.value.length > 0 && idx < inputRefs.current.length-1){
      inputRefs.current[idx+1].focus();
    }
  }
  
  const handlekeyDown = (e,idx)=>{
    if(e.key === "Backspace" && e.target.value === '' && idx > 0){
      inputRefs.current[idx-1].focus();
    }
  }

  const handlePaste = (e)=>{
    const paste = e.clipboardData.getData('text');
    const pasteArray = paste.split('');
    pasteArray.forEach((char,idx)=>{
      if(inputRefs.current[idx]){
        inputRefs.current[idx].value = char;
      }
    })
  }

  const handleSubmit = async(e)=>{
    e.preventDefault();
    try{
      const otpArray = inputRefs.current.map((e)=>e.value);
      const otp = otpArray.join('');
      let res = await axios.post(`${backendUrl}/api/v1/user/verify-account`,{otp},{withCredentials:true});;
      if(res.data.success){
        toast.success(res.data.message);
        setTimeout(()=>{
          navigate('/');
          getUserData();
        },1000);
      }
      else{
        toast.error(error.response.data.message);
      }
    }
    catch(error){
      toast.error(error.response.data.message);
    }
  };

  useEffect(()=>{
    isLoggedin && userData && userData.isAccountVerified && navigate('/');
  },[isLoggedin,userData]);
  

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-blue-200 via-[#5c92e8] to-purple-400">
      <img onClick={() => navigate("/")} src={assets.logo} alt="logo" className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"/>
      <ToastContainer position='top-right' autoClose={1000} theme='dark'/>
      <form onSubmit={handleSubmit} className='bg-slate-900 p-8 rounded-md shadow-lg w-96 text-sm' action="post">
        <h1 className='text-white font-semibold text-2xl text-center mb-4'>Email Verify OTP</h1>
        <p className='text-center mb-6 text-indigo-300'>Enter the 6-digit Code send to your email id.</p>
        <div onPaste={handlePaste} className='flex justify-between mb-8'>
            {Array(6).fill(0).map((_,idx)=>{
              return (
                <input
                  ref={(e) => (inputRefs.current[idx] = e)}
                  onInput={(e) => handleInput(e, idx)}
                  onKeyDown={(e) => handlekeyDown(e,idx)}
                  required
                  type="text"
                  maxLength={1}
                  key={idx}
                  className="w-12 h-12 bg-gray-700 text-center rounded-md text-xl border text-white"
                />
              );
            })}
        </div>
        <button className='w-full py-2.5 rounded-md bg-linear-to-r from-indigo-400 via-indigo-700 to-indigo-700 text-lg font-medium text-white hover:scale-105 transition-all ease-in-out duration-200 hover:cursor-pointer'>Verify Email</button>
      </form>
    </div>
  );
}

export default VerifyEmail
import React, { useContext } from 'react'
import { assets } from '../assets/assets.js'
import {useLocation, useNavigate} from 'react-router-dom'
import { AppContent } from '../Context/AppContext.jsx';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';

const Navbar = () => {
  const navigate = useNavigate();
  const path = useLocation();
  const {isLoggedin, backendUrl, userData, setIsLoggedin, setUserData} = useContext(AppContent);

  const logOutHandler = async()=>{
    try{
      let res = await axios.get(`${backendUrl}/api/v1/user/logout`,{withCredentials:true});
      if(res.data.success){
        toast.success(res.data.message);
        setIsLoggedin(false);
        setUserData(null);
      }
      else toast.error(error.response.data.message);
    }
    catch(error){
      toast.error(error.response.data.message);
    }
  };

  const sendOtpHandler = async()=>{
    try{
      let res = await axios.post(`${backendUrl}/api/v1/user/send-verify-otp`,'',{withCredentials:true});
      if(res.data.success){
        toast.success(res.data.message);
        setTimeout(()=>{
          navigate("/email-verify");
        },1000);
      }
      else toast.error(error.response.data.message);
    }
    catch(error){
      toast.error(error.response.data.message);
    }
  };

  return (
    <div className="w-full flex items-center justify-between p-4 sm:p-6 sm:px-24 absolute top-0">
      <img src={assets.logo} alt="logo" className="w-28 sm:w-32" />
      <ToastContainer theme='dark' position='top-right' autoClose={1000}/>
      {userData ? (
        <div className="flex w-8 h-8 rounded-full items-center justify-center bg-black text-white relative group">
          {userData.name[0].toUpperCase()}
          <div className="absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-10 w-30">
            <ul className="text-black list-none m-0 p-2 text-sm bg-gray-300">
              {!userData.isAccountVerified && (
                <li onClick={sendOtpHandler} className="px-2 py-1 hover:bg-gray-200 cursor-pointer">
                  Verify email
                </li>
              )}
              <li onClick={logOutHandler} className="px-2 font-medium text-red-600 py-1 hover:bg-gray-200 cursor-pointer">
                LogOut
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <button
        onClick={() => navigate("/login")}
        className="flex items-center gap-2 border border-gray-500 rounded-full py-2 px-6 text-gray-800 hover:bg-gray-100 transition-all"
        >
          Login
          <img src={assets.arrow_icon} alt="arrow-icon" />
        </button>
      )}
    </div>
  );
}

export default Navbar
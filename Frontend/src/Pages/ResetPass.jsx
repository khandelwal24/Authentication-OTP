import React, { useContext, useRef, useState } from 'react'
import { assets } from '../assets/assets';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { AppContent } from '../Context/AppContext';
import axios from 'axios';


const ResetPass = () => {
  const {backendUrl} = useContext(AppContent);
  const navigate = useNavigate();

  const [mail,setmail] = useState('');
  const [newpass, setnewPass] = useState('');

  const [isEmailSent, setIsEmailSent] = useState(false);
  const [otp, setOtp] = useState(false);
  const [isOTPSubmited, setIsOTPSubmited] = useState(false);
  
  const inputRefs = useRef([]);

   const handleInput = (e, idx) => {
     if (e.target.value.length > 0 && idx < inputRefs.current.length - 1) {
       inputRefs.current[idx + 1].focus();
     }
   };

   const handlekeyDown = (e, idx) => {
     if (e.key === "Backspace" && e.target.value === "" && idx > 0) {
       inputRefs.current[idx - 1].focus();
     }
   };

   const handlePaste = (e) => {
     const paste = e.clipboardData.getData("text");
     const pasteArray = paste.split("");
     pasteArray.forEach((char, idx) => {
       if (inputRefs.current[idx]) {
         inputRefs.current[idx].value = char;
       }
     });
   };

    const OnSubmitEmail = async(e)=>{
      e.preventDefault();
      try{
        let res = await axios.post(`${backendUrl}/api/v1/user/send-reset-otp`,{email:mail},{withCredentials:true});
        if(res.data.success){
          toast.success(res.data.message);
          setIsEmailSent(true);
        }else{
          toast.error(error.response.data.message);
        }
      }
      catch(error){
        toast.error(error.response.data.message);
      }
    };

    const OnSubmitOTP = async(e)=>{
      e.preventDefault();
      try{
        const otpArray = inputRefs.current.map((e)=>e.value);
        setOtp(otpArray.join(''));
        let res = await axios.post(`${backendUrl}/api/v1/user/verify-reset-otp`,{email:mail,otp},{withCredentials:true});
        if(res.data.success){
          toast.success(res.data.message);
          setIsOTPSubmited(true);
        }
        else toast.error(error.response.data.message);
      }
      catch(error){
        toast.error(error.response.data.message);
      }
    };

    const OnSubmitNewPass = async(e)=>{
      e.preventDefault();
      try{
        let res = await axios.post(`${backendUrl}/api/v1/user/reset-password`, {
          email: mail,
          newPassword:newpass,
        },{withCredentials:true});
        if(res.data.success){
          toast.success(res.data.message);
          setTimeout(()=>{
            navigate('/login')
          },1000);
        }
        else toast.error(error.response.data.message);
      }
      catch(error){
        toast.error(error.response.data.message);
      }
    };  


  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-blue-200 via-[#5c92e8] to-purple-400">
      <img
        onClick={() => navigate("/")}
        src={assets.logo}
        alt="logo"
        className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
      />
      <ToastContainer position="top-right" autoClose={1000} theme="dark" />

      {!isEmailSent && (
        <form
          onSubmit={OnSubmitEmail}
          action="post"
          className="bg-slate-900 p-8 rounded-md shadow-lg w-96 text-sm"
        >
          <h1 className="text-white font-semibold text-2xl text-center mb-4">
            Reset password
          </h1>
          <p className="text-center mb-6 text-indigo-300">
            Enter your registered email address
          </p>

          <div className="relative mb-4 items-center flex gap-3 w-full px-4 py-2 rounded-full bg-[#333A5C]">
            <img src={assets.mail_icon} alt="mail-img" />
            <input
              type="email"
              value={mail}
              onChange={(e) => setmail(e.target.value)}
              placeholder="Enter email-ID"
              required
              className="p-1.5 w-full text-white outline-none focus:outline-none"
            />
          </div>

          <button className="w-full py-2.5 rounded-full bg-linear-to-r from-indigo-400 via-indigo-700 to-indigo-700 text-lg font-mono text-white hover:scale-105 transition-all ease-in-out duration-200 hover:cursor-pointer">
            Submit
          </button>
        </form>
      )}

      {/* Otp Input Form */}

      {!isOTPSubmited && isEmailSent && (
        <form
          onSubmit={OnSubmitOTP}
          className="bg-slate-900 p-8 rounded-md shadow-lg w-96 text-sm"
          action="post"
        >
          <h1 className="text-white font-semibold text-2xl text-center mb-4">
            Reset Password OTP
          </h1>
          <p className="text-center mb-6 text-indigo-300">
            Enter the 6-digit Code send to your email id.
          </p>
          <div onPaste={handlePaste} className="flex justify-between mb-8">
            {Array(6)
              .fill(0)
              .map((_, idx) => {
                return (
                  <input
                    ref={(e) => (inputRefs.current[idx] = e)}
                    onInput={(e) => handleInput(e, idx)}
                    onKeyDown={(e) => handlekeyDown(e, idx)}
                    required
                    type="text"
                    maxLength={1}
                    key={idx}
                    className="w-12 h-12 bg-gray-700 text-center rounded-md text-xl border text-white"
                  />
                );
              })}
          </div>
          <button className="w-full py-2.5 rounded-md bg-linear-to-r from-indigo-400 via-indigo-700 to-indigo-700 text-lg font-medium text-white hover:scale-105 transition-all ease-in-out duration-200 hover:cursor-pointer">
            Submit
          </button>
        </form>
      )}

      {/* New password form */}

      {isOTPSubmited && isEmailSent && (
        <form
          onSubmit={OnSubmitNewPass}
          action="post"
          className="bg-slate-900 p-8 rounded-md shadow-lg w-96 text-sm"
        >
          <h1 className="text-white font-semibold text-2xl text-center mb-4">
            New password
          </h1>
          <p className="text-center mb-6 text-indigo-300">
            Enter the new password below
          </p>

          <div className="relative mb-4 items-center flex gap-3 w-full px-4 py-2 rounded-full bg-[#333A5C]">
            <img src={assets.lock_icon} alt="mail-img" />
            <input
              type="password"
              value={newpass}
              onChange={(e) => setnewPass(e.target.value)}
              placeholder="Enter new password"
              required
              className="p-1.5 w-full text-white outline-none focus:outline-none"
            />
          </div>

          <button className="w-full py-2.5 rounded-full bg-linear-to-r from-indigo-400 via-indigo-700 to-indigo-700 text-lg font-mono text-white hover:scale-105 transition-all ease-in-out duration-200 hover:cursor-pointer">
            Submit
          </button>
        </form>
      )}
    </div>
  );
}

export default ResetPass
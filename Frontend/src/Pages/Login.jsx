import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets.js';
import { useNavigate } from 'react-router-dom';
import { AppContent } from '../Context/AppContext.jsx';
import axios from 'axios'
import {ToastContainer, toast} from 'react-toastify'


const Login = () => {
  const navigate = useNavigate();
  const { backendUrl, setIsLoggedin, setisLoading, isLoading, getUserData } = useContext(AppContent);

  const [state, setState] = useState('Sign Up');
  
  const [formData, setFormData] = useState({
    name:'',
    email:'',
    password:''
  });

  const getVal = (e)=>{
    const oldData = {...formData};
    const InputName = e.target.name;
    const InputVal = e.target.value;
    oldData[InputName] = InputVal;
    setFormData(oldData);
  };

  const SubmitHandler = async (e)=>{
    e.preventDefault();
    try{
      if(state === "Sign Up"){
        let res = await axios.post(`${backendUrl}/api/v1/user/register`,formData,{withCredentials:true});
        if(res?.data.success){
          toast.success(res?.data.message);
          setTimeout(()=>{
            setState("Login");
          },1000);
        }
        else{
          toast.error(error.response?.data?.message);
        }
      }
      
      else{
        let res = await axios.post(
          `${backendUrl}/api/v1/user/login`,
          formData,
          { withCredentials: true },
        );
        if(res?.data.success) {
          toast.success(res?.data.message);
          setIsLoggedin(true);
          getUserData();
          setTimeout(() => {
            setisLoading(true);
            navigate("/");
          }, 1000);
        } else {
          toast.error(error.response?.data?.message);
        }
      }
    }
    catch(error){
      toast.error(error.response?.data?.message);
    }
    finally{
      setisLoading(false);
      setFormData({
        name:'',
        email:'',
        password:''
      })
    }
  };
  


  return (
    <div className="flex items-center justify-center min-h-screen px-6 sm:px-0 bg-linear-to-r from-blue-200 via-[#5c92e8] to-purple-400">
      <img
        onClick={() => navigate("/")}
        src={assets.logo}
        alt="logo"
        className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
      />
      <ToastContainer theme="dark" autoClose={1000} />
      <div className="bg-slate-900 p-10 rounded-lg shadow-lg w-full text-indigo-300 sm:w-96">
        <h2 className="text-3xl font-semibold text-white text-center mb-3">
          {state === "Sign Up" ? "Create Account" : "Login"}
        </h2>
        <p className="text-center mb-6 text-sm">
          {state === "Sign Up"
            ? "Create Your account"
            : "Login to your account"}
        </p>

        <form onSubmit={SubmitHandler} action="post" className="">
          {state === "Sign Up" && (
            <div className="relative mb-4 items-center flex gap-3 w-full px-4 py-2 rounded-full bg-[#333A5C]">
              <img src={assets.person_icon} alt="person-img" />
              <input
                name="name"
                value={formData.name}
                onChange={getVal}
                type="text"
                placeholder="Enter Full Name"
                required
                className="p-1.5 w-full text-white outline-none focus:outline-none"
              />
            </div>
          )}

          <div className="relative mb-4 items-center flex gap-3 w-full px-4 py-2 rounded-full bg-[#333A5C]">
            <img src={assets.mail_icon} alt="mail-img" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={getVal}
              placeholder="Enter email-ID"
              required
              className="p-1.5 w-full text-white outline-none focus:outline-none"
            />
          </div>

          <div className="relative mb-4 items-center flex gap-3 w-full px-4 py-2 rounded-full bg-[#333A5C]">
            <img src={assets.lock_icon} alt="lock-img" />
            <input
              name="password"
              value={formData.password}
              onChange={getVal}
              type="password"
              placeholder="Enter Password"
              required
              className="p-1.5 w-full text-white outline-none focus:outline-none"
            />
          </div>

          <p
            onClick={() => navigate("/reset-password")}
            className="mb-4 text-indigo-400 cursor-pointer hover:text-indigo-200 hover:underline"
          >
            Forgot Password?
          </p>

          <button className="w-full cursor-pointer font-medium text-white rounded-full py-2.5 hover:bg-linear-to-l  bg-linear-to-r from-indigo-500 via-[#4639a8] to-indigo-900">
            {state}
          </button>
        </form>

        {state === "Sign Up" ? (
          <p className="text-gray-400 text-center text-xs mt-4">
            Already have an account?{" "}
            <span
              onClick={() => setState("Login")}
              className="text-blue-400 cursor-pointer underline"
            >
              Login
            </span>
          </p>
        ) : (
          <p className="text-gray-400 text-center text-xs mt-4">
            Don't have an account?{" "}
            <span
              onClick={() => setState("Sign Up")}
              className="text-blue-400 cursor-pointer underline"
            >
              Sign Up
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

export default Login
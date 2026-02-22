import axios from "axios";
import { createContext, useState } from "react";
import { toast } from "react-toastify";

export const AppContent = createContext();

export const AppContextProvider = (props)=>{
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [isLoggedin, setIsLoggedin] = useState(false);
    const [userData, setUserData] = useState(null);
    const [isLoading, setisLoading] = useState(false);
    
    const getUserData = async()=>{
        try{
            const res = await axios.get(`${backendUrl}/api/v1/user/details`,{withCredentials:true});
            if(res.data.success) setUserData(res.data.userData);
            else toast.error(error?.response?.data.message);
        }
        catch(error){
            toast.error(error?.response?.data.message);
        }
    };
    

    const value = {
      backendUrl,
      isLoggedin,
      setIsLoggedin,
      userData,
      setUserData,
      isLoading,
      setisLoading,
      getUserData,
    };

    return(
        <AppContent.Provider value={value}>
            {props.children}
        </AppContent.Provider>
    )
}
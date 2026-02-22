import mongoose from "mongoose";
import express from 'express'
import jwt from 'jsonwebtoken'
import cors from 'cors'
import 'dotenv/config'
import cookieParser from "cookie-parser";
import bcrypt from 'bcryptjs'
import { UserModel } from "../Models/UserM.js";
import { transporter } from "../Utils/MailSender.js";
import { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE } from "../Utils/EmailTemplete.js";

export const register = async(req,res)=>{
    try{
        const {name,email,password} = req.body;
        if(!name || !email || !password || password.length < 8) return res.status(404).json({message:'All feilds are required or password length < 8',success:false});

        let user = await UserModel.findOne({email});
        if(user) return res.status(403).json({message:'User is already registered',success:false});
         
        const hashPass = await bcrypt.hash(password,10);
        user = await UserModel.create({name,email,password:hashPass});
        
        // Welcome Mail Send karo on user SignUp
        const mailContent = {
            from: process.env.SENDER_EMAIL,
            to:email,
            subject: `Welcome to User Authentication Application ${user.name}`,
            html: `Welcome to Good-Learner website. Your account has been created with email id: ${email}`
        }
        await transporter.sendMail(mailContent);

        return res.status(200).json({message:'User Registered Successfully - Login Now !!!',success:true,user});
    }
    catch(error){
        return res.status(500).json({message:'Error occured in Register',success:false,error});
    }
};

export const login = async(req,res)=>{
    try{
        const {email,password} = req.body;
        if(!email || !password) return res.status(404).json({message:'Something is Missing',success:false});

        let user = await UserModel.findOne({email});
        if(!user) return res.status(400).json({message:'User not Found',success:false});

        const verifyPass = await bcrypt.compare(password,user.password);
        if(!verifyPass) return res.status(400).json({message:'Incorrect Password',success:false});

        const payload = {
            userId: user._id,
            uemail: user.email,
        };

        const token = jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:'1d'});
        
        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? "none" : "strict",
            maxAge: new Date(Date.now()+1*24*60*60*1000)
        };

        user = user.toObject();
        user.token = token;
        user.password = undefined;

        return res.cookie("Rcookie",token,options).status(200).json({message:`Welcome ${user.name} Login Successfull`,success:true,user});
    }
    catch(error){
        return res.status(500).json({message:'Error Occured in Login',success:false,error});
    }
};

export const Logout = async(req,res)=>{
    try{
        res.clearCookie("Rcookie",{maxAge:0});
        return res.cookie("Rcookie", "", { maxAge: 0 }).status(200).json({ message: "User Logged Out Successfully", success: true });
    }
    catch(error){
        return res.status(500).json({message:'Error Occured in Log out',error});
    }
};

export const sendVerifyOtp = async(req,res)=>{
    try{
        const UserId = req.id;
        console.log("User ID Send wala",req.id);

        let user = await UserModel.findById(UserId);
        if(!user) return res.status(404).json({message:'User not exists',success:false});

        if(user.isAccountVerified) return res.status(403).json({message:'Account is Already verified',success:false});

        // Now generate a 6-digit OTP:
        const otp = String(Math.floor(100000 + Math.random()*900000));

        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 24*60*60*1000
        
        await user.save();

        // Send email:
        const mailContent = {
          from: process.env.SENDER_EMAIL,
          to: user.email,
          subject: `Account Verification OTP`,
        //   text: `You OTP is ${otp}. Verify your Account with this OTP`,
          html: EMAIL_VERIFY_TEMPLATE.replace("{{email}}", user.email).replace("{{otp}}",otp)
        };
        await transporter.sendMail(mailContent);
        return res.status(200).json({message:'OTP Send to your email',success:true});
    }
    catch(error){
        console.log(error);
        return res.status(500).json({message:'Error Occured in sending OTP',success:false,error});
    }
};

export const VerifyOTP = async(req,res)=>{
    try{
        const userId = req.id;
        const { otp } = req.body;

        if(!userId || !otp) return res.status(404).json({message:'Missing details',success:false});

        let user = await UserModel.findById(userId);
        if(!user) return res.status(404).json({message:'User not exists',success:false});

        // Verify the OTP:
        if(user.verifyOtp==='' || user.verifyOtp !== otp) return res.status(403).json({message:'Invalid OTP',success:false});
        if(user.verifyOtpExpireAt < Date.now()) return res.status(500).json({message:'OTP has Expired',success:false})
        
        // Verify the isAccountVerified:
        user.isAccountVerified = true;
        user.verifyOtp = '',
        user.verifyOtpExpireAt = 0;

        await user.save();
        return res.status(200).json({message:'Email Verified Successfully',success:true});
    }
    catch(error){
        return res
          .status(500)
          .json({
            message: "Bad request in verifying Email OTP",
            success: false,
            error,
          });
    }
};

export const sendResetOTP = async(req,res)=>{
    try{
        const UserId = req.id;
        
        const {email} = req.body;
        if(!email) return res.status(404).json({message:'Email is Required',success:false});

        let user = await UserModel.findOne({email});
        if(!user) return res.status(404).json({message:'User not found',success:false});

        // Gereate OTP for reset Password:-
        const otp = String(Math.floor(100000 + Math.random() * 900000));

        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 5 * 60 * 1000;

        await user.save();

        // Send email:
        const mailContent = {
          from: process.env.SENDER_EMAIL,
          to: user.email,
          subject: `Password Reset OTP`,
          text: `You OTP is ${otp}. Enter this OTP to change your Password`,
          html: PASSWORD_RESET_TEMPLATE.replace("{{email}}",user.email).replace("{{otp}}",otp)
        };
        await transporter.sendMail(mailContent);
        return res.status(200).json({message:'Password reset otp send to your email',success:true});
    }
    catch(error){
        return res.status(500).json({message:'Error occured in sending reset password Otp',success:false,error});
    }
};

export const VerifyResetOTP = async (req, res) => {
  try {
    const {email, otp } = req.body;

    if (!otp) return res.status(404).json({ message: "Missing details", success: false });

    let user = await UserModel.findOne({email});
    if(!user) return res.status(404).json({ message: "User not exists", success: false });

    // Verify the OTP:
    if (user.resetOtp === "" || user.resetOtp !== otp) return res.status(403).json({ message: "Invalid OTP", success: false });
    if (user.resetOtpExpireAt < Date.now()) return res.status(500).json({ message: "OTP has Expired", success: false });

    // Verify the isAccountVerified:
    user.resetOtp = '';
    user.resetOtpExpireAt = 0;

    await user.save();
    return res
      .status(200)
      .json({ message: "OTP verified Successfully", success: true });
  } catch (error) {
    return res.status(500).json({message:'Bad request in verifying reset OTP',success:false,error});
  }
};

export const ResetPassword = async(req,res)=>{
    try{
        const {email, newPassword} = req.body;
        if(!email || !newPassword) return res.status(404).json({message:'Something is Missing',success:false});
        
        let user = await UserModel.findOne({email});
        if(!user) return res.status(403).json({message:'user not exist',success:false});

        const hasPass = await bcrypt.hash(newPassword,10);
        user.password = hasPass;

        await user.save();
        return res.status(200).json({message:'Password has been reset Successfully',success:true});
    }
    catch(error){
        return res.status(500).json({message:'Error occured in reseting the password',success:false,error});
    }
};

export const getUserDataById = async(req,res)=>{
    try{
        const userId = req.id;
        const user = await UserModel.findById(userId);
        if(!user) return res.status(404).json({message:'This User does not exists in Database',success:false});
        
        return res.status(200).json({message:'Users Detials are fetched Successfully',success:true,userData:{name:user.name, isAccountVerified:user.isAccountVerified}});
    }
    catch(error){
        return res.status(500).json({message:'bad request',success:false,error});
    }
};
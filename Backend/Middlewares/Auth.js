import express from 'express'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import 'dotenv/config'
import cookieParser from 'cookie-parser'

export const isAuthenicated = async(req,res,next)=>{
    try{
        const token = req?.cookies?.Rcookie || req.body?.token
        if(!token) return res.status(404).json({message:'Token not found',success:false});
        const decode = await jwt.verify(token,process.env.JWT_SECRET);
        if(!decode) return res.status(500).json({message:'Invalid Token',success:false});
        req.id = decode.userId;
        req.user = decode;
        next();
    }
    catch(error){
        console.log('Error in Auth Middleware',error);
        return res.status(500).json({message:'bad request Server Error in Authentication middleware',error});
    }
};
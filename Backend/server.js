import mongoose from "mongoose";
import express from 'express'
import cookieParser from "cookie-parser";
import cors from 'cors'
import 'dotenv/config'

import UserR from './Routes/UserRoutes.js'

const app = express();

// middlwares...
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({extended:true}));
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true,
    methods:['POST','GET','PUT','DELETE'],
}));

// Routes...
app.use('/api/v1/user',UserR);

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URL,{dbName:'Authentication'}).then(()=>console.log('MongoDB Connected Successfully')).catch(()=>console.log('Error Occured in Connecting to DB'));
app.listen(port,()=>console.log(`Server is running fine on port ${port}`));

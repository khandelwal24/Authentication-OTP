import express from 'express'
import { Router } from 'express'
import { getUserDataById, login, Logout, register, ResetPassword, sendResetOTP, sendVerifyOtp, VerifyOTP, VerifyResetOTP } from '../Controls/UserController.js';
import { isAuthenicated } from '../Middlewares/Auth.js';

const router = express.Router();

router.route('/register').post(register);
router.route('/login').post(login);
router.route('/logout').get(Logout);
router.route('/send-verify-otp').post(isAuthenicated,sendVerifyOtp);
router.route('/verify-account').post(isAuthenicated,VerifyOTP);
router.route("/send-reset-otp").post(sendResetOTP);
router.route("/verify-reset-otp").post(VerifyResetOTP);
router.route("/reset-password").post(ResetPassword);

router.route("/details").get(isAuthenicated,getUserDataById);

export default router;
import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

export async function signup(req, res) {
  try {
    const { email, password } = req.body;

    const isAlreadyRegistered = await userModel.findOne({ email });

    if (isAlreadyRegistered) {
      return res.status(409).json({
        success: false,
        message: "User is Already Registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({ email, password: hashedPassword });

    console.log(hashedPassword);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    //AUTHENTICATING
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(409).json({
        success: false,
        message: "User not found",
      });
    }

    const checkPass = await bcrypt.compare(password, user.password);

    if (!checkPass) {
      return res.status(401).json({
        success: false,
        message: "Invalid Password",
      });
    }

    // GENERATING REFRESH AND ACCESS TOKEN

    const refreshToken = jwt.sign({ id: user._id }, config.JWT_SECRET_REFRESH, {
      expiresIn: "7d",
    });
    const hashedRefreshToken = bcrypt.hash(refreshToken, 10);

    const accessToken = jwt.sign({ id: user._id }, config.JWT_SECRET_ACCESS, {
      expiresIn: "15m",
    });

    // SENDING REFRESH TOKEN AS COOKIE

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      user: {
        email: user.email,
      },
      accessToken,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err,
    });
  }
}

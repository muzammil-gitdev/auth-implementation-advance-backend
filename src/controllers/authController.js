import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt, { decode } from "jsonwebtoken";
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
      return res.status(401).json({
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

export async function getMe(req, res) {
  try {
    // console.log(req.user);
    // const token = req.headers.authorization?.split(" ")[1];
    // if (!token) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Token Not Found",
    //   });
    // }
    // const decoded = jwt.verify(token, config.JWT_SECRET_ACCESS);

    // const user = await userModel.findById(decoded.id);
    const user = await userModel.findById(req.user);

    res.status(200).json({
      success: true,
      email: user.email,
    });
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(400).json({
        success: false,
        message: "Token Expired",
      });
    }
    res.status(500).json({
      success: false,
      message: err.message,
      err,
    });
  }
}

export async function refreshToken(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token not found",
      });
    }

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET_REFRESH);

    const newRefreshToken = jwt.sign(
      { id: decoded.id },
      config.JWT_SECRET_REFRESH,
      { expiresIn: "7d" },
    );
    const accessToken = jwt.sign({ id: decoded.id }, config.JWT_SECRET_ACCESS, {
      expiresIn: "15m",
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      accessToken,
      message: "AT generated Successully",
    });
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(402).json({
        success: false,
        message: "Refresh Token Expired!",
      });
    }
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

export async function logout(req, res) {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.status(200).json({
      success: true,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

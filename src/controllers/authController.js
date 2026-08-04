import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";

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

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(409).json({
        success: false,
        message: "User not found",
      });
    }

    const checkPass = await bcrypt.compare(password, user.password);

    if (!checkPass) {
      console.log("War Gaye Lala");
      return res.status(401).json({
        success: false,
        message: "Invalid Password",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err,
    });
  }
}

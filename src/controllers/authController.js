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

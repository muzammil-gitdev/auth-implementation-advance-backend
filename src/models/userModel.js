import mongoose from "mongoose";
import validator from "validator";

const userSchema = mongoose.Schema({
  email: {
    type: String,
    required: [true, "Email is Required"],
    validator: {
      validator: (value) => validator.isEmail(value),
      message: "Please Provide a valid email",
    },
  },
  password: {
    type: String,
    required: [true, "Password is required"],
  },
});

const userModel = mongoose.model("user", userSchema);

export default userModel;

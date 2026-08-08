import jwt from "jsonwebtoken";
import config from "../config/config.js";

export default async function verifyAccessToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    const accessToken = authHeader.split(" ")[1];

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Access token not found!",
      });
    }

    const decoded = jwt.verify(accessToken, config.JWT_SECRET_ACCESS);

    req.user = decoded.id;
    next();
  } catch (err) {
    if (err.message === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Access Token Expired",
      });
    }
    res.status(401).json({
      success: false,
      message: err.message,
    });
  }
}

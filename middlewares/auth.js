import jwt from "jsonwebtoken";
import { JWT_KEY } from "../constants.js";

export function auth(req, res, next) {
  const token = req.cookies.token;

  try {
    const verifyResult = jwt.verify(token, JWT_KEY.JWT_SECRET);

    req.user = {
      email: verifyResult.email,
    };

    next();
  } catch (e) {
    res.redirect("/login");
  }
}

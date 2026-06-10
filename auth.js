const jwt = require("jsonwebtoken");
const secret = process.env.JWT_SECRET_KEY || "fitnessAppSecretKey";

module.exports.createAccessToken = (user) => {
  const data = { id: user._id, email: user.email };
  return jwt.sign(data, secret, { expiresIn: "1d" });
};

module.exports.verify = (req, res, next) => {
  let token = req.headers.authorization;
  if (typeof token === "undefined") {
    return res.status(401).json({ message: "No token provided." });
  }
  token = token.slice(7); // Remove "Bearer "
  jwt.verify(token, secret, (err, decodedToken) => {
    if (err) {
      return res.status(401).json({ message: "Invalid or expired token." });
    }
    req.user = decodedToken;
    next();
  });
};
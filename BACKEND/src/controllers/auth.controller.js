const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const blacklistModel = require("../models/blackList.model")
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

async function registerUserController(req, res) {
  const { username, email, password } = req.body ?? {};

  if (
    typeof username !== "string" ||
    !username.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({ message: "username, email, and password are required" });
  }

  const normalizedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const isUserAlreadyExits = await userModel.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (isUserAlreadyExits) {
    return res.status(400).json({
      message: "An account already exists with this email or username",
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username: normalizedUsername,
    email: normalizedEmail,
    password: hash,
  });

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token, cookieOptions);

  res.status(201).json({
    message: "User registered successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

async function loginUserController(req, res) {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const user = await userModel.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
   return res.status(400).json({
      message: "User does not exist",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
       message: "Password is invalid",
    });
  }

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token",token,cookieOptions)

  res.status(200).json({
    message:"user loggedIn successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }
  })
}

async function logoutUserController(req,res) {

    const token = req.cookies?.token
    if(token){
        await blacklistModel.create({token})
    }

    res.clearCookie("token", cookieOptions)
    res.status(200).json({
        message:"user logged out successfully"
    })

}

async function getMeController(req,res){
  const user = await userModel.findById(req.user.id)
  if(!user){
    return res.status(404).json({
      message:'User does not exist'
    })
  }

  res.status(200).json({
    message:"User details fetched successfully",
    user:{
      id:user._id,
      username:user.username,
      email:user.email
    }
  })

}

module.exports = {
  registerUserController,
  loginUserController,
  logoutUserController,
  getMeController,
};

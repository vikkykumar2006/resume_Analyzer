const jwt  = require("jsonwebtoken")
const blacklistModel = require("../models/blackList.model")


async function authUser(req,res,next){
    const token = req.cookies?.token

    if(!token){
       return res.status(401).json({
            message:"token not provided"
        })
    }

    const isTokenBlackListed = await  blacklistModel.findOne({token})

    if(isTokenBlackListed){
       return res.status(401).json({
            message:"token is blacklisted, please log in again"
        })
    }

   try {
     const decode = jwt.verify(token,process.env.JWT_SECRET)
     req.user = decode
     next()
   } catch (error) {
    return res.status(401).json({
        message:"Invalid token"
    })
   }
}

module.exports = {
    authUser
}
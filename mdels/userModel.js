const mongoose =require('mongoose')
// import { Schema } from 'mongoose'
const userSchema =new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },
    userpassword:{
        type:String,
        required:true
    }
})
module.exports=mongoose.model('User',userSchema)
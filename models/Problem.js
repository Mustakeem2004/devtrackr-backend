const mongoose=require("mongoose");

const problemSchema = new mongoose.Schema(
    {
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
      type: String,
      required: true,
    },
    platform:{
        type: String,
        required: true,
    },
    difficulty:{
        type: String,
        required: true,
        enum: ["Easy", "Medium", "Hard"],
    },
    topic: {
      type: String,
      required: true,
    },
    solvedAt: {
      type: Date,
      default: Date.now,
    },  
   },

   { timestamps: true }
);


module.exports = mongoose.model("Problem",problemSchema);
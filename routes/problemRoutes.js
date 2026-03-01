const express=require("express");
const router=express.Router();
const { protect } = require("../middleware/authMiddleware");
const {addProblem,getMyProblems,getMyProblemStats,deleteProblem,updateProblem} = require("../controllers/problemController");

router.get("/",protect,getMyProblems);
router.post("/",protect,addProblem);
router.get("/stats",protect,getMyProblemStats)
router.delete("/:id", protect, deleteProblem);
router.put("/:id", protect, updateProblem);

module.exports=router;
const User = require("../models/User");
const Problem = require("../models/Problem");

const addProblem = async (req, res) => {
  try {
    const { title, platform, difficulty, topic } = req.body;

    if (!title || !platform || !difficulty || !topic) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findById(req.user._id);

    // Get last solved problem BEFORE creating new one
    const lastProblem = await Problem.findOne({ user: req.user._id })
      .sort({ solvedAt: -1 });

    const todayString = new Date().toDateString();

    if (!lastProblem) {
      // First problem ever
      user.currentStreak = 1;
      user.longestStreak = 1;
    } else {
      const lastSolvedString = new Date(lastProblem.solvedAt).toDateString();

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();

      if (lastSolvedString === todayString) {
        // Already solved today → do nothing
      } 
      else if (lastSolvedString === yesterdayString) {
        // Solved yesterday → increase streak
        user.currentStreak += 1;
      } 
      else {
        // Missed days → reset streak
        user.currentStreak = 1;
      }

      // Update longest streak if needed
      if (user.currentStreak > user.longestStreak) {
        user.longestStreak = user.currentStreak;
      }
    }

    await user.save();

    // Now create new problem
    const problem = await Problem.create({
      user: req.user._id,
      title,
      platform,
      difficulty,
      topic,
    });

    return res.status(201).json(problem);

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};



const getMyProblems = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    const total = await Problem.countDocuments({ user: req.user._id });

    const problems = await Problem.find({ user: req.user._id })
      .sort({ createdAt: -1 }) // newest first
      .skip(skip)
      .limit(limit);

    res.json({
      total,
      page,
      pages: Math.ceil(total / limit),
      problems,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const getMyProblemStats = async (req,res) =>{
    try{
        const userId= req.user._id;
        const stats = await Problem.aggregate([ 
        {
            $match : {user : userId}
        },

        {
            $group: {
                _id: "$difficulty",
                count: { $sum: 1 }
            }
        }
    ]);

        let result={
            total: 0,
            easy: 0,
            medium: 0,
            hard: 0,
        }

        stats.forEach(item => {
            result.total += item.count;
            if (item._id === "Easy") result.easy = item.count;
            if (item._id === "Medium") result.medium = item.count;
            if (item._id === "Hard") result.hard = item.count;
        });

        return res.status(200).json(result);

    }catch(error){
        return res.status(500).json({message : error.message});
    }



    
};



const deleteProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // Check ownership
    if (problem.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await problem.deleteOne();

    return res.json({ message: "Problem deleted successfully" });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


const updateProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // Ownership check
    if (problem.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const { title, platform, difficulty, topic } = req.body;

    // Update only provided fields
    problem.title = title || problem.title;
    problem.platform = platform || problem.platform;
    problem.difficulty = difficulty || problem.difficulty;
    problem.topic = topic || problem.topic;

    const updatedProblem = await problem.save();

    return res.json(updatedProblem);

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {addProblem,getMyProblems,getMyProblemStats,deleteProblem,updateProblem};
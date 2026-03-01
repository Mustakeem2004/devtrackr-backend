const Problem = require("../models/Problem");

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Problem.aggregate([
      {
        $group: {
          _id: "$user",
          totalProblems: { $sum: 1 }
        }
      },
      {
        $sort: { totalProblems: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: "users",          // MongoDB collection name
          localField: "_id",      // grouped user id
          foreignField: "_id",    // match with User _id
          as: "userDetails"
        }
      },
      {
        $unwind: "$userDetails"
      },
      {
        $project: {
          _id: 0,
          name: "$userDetails.name",
          totalProblems: 1
        }
      }
    ]);

    res.json(leaderboard);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeaderboard };
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const verifyRole = require("../middleware/verifyRole");

const {
  createCampaign,
  getCampaigns,
  getCampaignById,
  donateToCampaign,
  getCampaignsByUser,
  getDonationsByUser,
} = require("../controllers/campaignController");

router.get("/", getCampaigns);                            // supports ?sort=...
router.get("/user/:userId", getCampaignsByUser);          
router.get("/donations/:userId", getDonationsByUser);     

router.post("/", auth, verifyRole(["owner", "admin"]), createCampaign);
router.post("/:id/donate", auth, donateToCampaign);       

router.get("/:id", getCampaignById);                     

module.exports = router;

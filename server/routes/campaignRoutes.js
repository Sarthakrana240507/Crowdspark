const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

const {
  createCampaign,
  getCampaigns,
  getCampaignById,
  donateToCampaign,
  getCampaignsByUser,
  getDonationsByUser,
  getAllCampaignsForAdmin,
  approveCampaign,
} = require("../controllers/campaignController");

router.get("/", getCampaigns);                            
router.get("/user/:userId", getCampaignsByUser);          
router.get("/donations/:userId", getDonationsByUser);     

router.post("/", auth, createCampaign);                   
router.post("/:id/donate", auth, donateToCampaign);       

router.get("/admin/campaigns", auth, auth.isAdmin, getAllCampaignsForAdmin);
router.patch("/admin/campaigns/:id/approve", auth, auth.isAdmin, approveCampaign);

router.get("/:id", getCampaignById);                     

module.exports = router;

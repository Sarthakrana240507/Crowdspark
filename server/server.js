const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const path = require("path");

const adminRoutes = require("./routes/adminRoutes");
const campaignRoutes = require("./routes/campaignRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const paymentRoutes = require('./routes/paymentRoutes');
const contactRoutes = require('./routes/contactRoutes');

const { initSocket, getIO } = require("./socket");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = initSocket(server);

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    
    // Auto-migrate old campaigns missing campaignId
    const Campaign = require("./models/Campaign");
    const generateCampaignId = require("./utils/generateCampaignId");
    
    try {
      const campaignsToUpdate = await Campaign.find({
        $or: [
          { campaignId: { $exists: false } },
          { campaignId: null },
          { campaignId: "" }
        ]
      });
      
      if (campaignsToUpdate.length > 0) {
        console.log(`Found ${campaignsToUpdate.length} campaigns missing campaignId. Generating IDs...`);
        for (const c of campaignsToUpdate) {
          c.campaignId = await generateCampaignId();
          await c.save({ validateModifiedOnly: true });
        }
        console.log("Finished generating missing campaign IDs.");
      }
    } catch (err) {
      console.error("Migration error:", err);
    }
  })
  .catch((err) => console.error("MongoDB connection error:", err));


app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use((req, res, next) => {
  req.io = getIO();
  next();
});

app.use("/api/campaigns", campaignRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/contact", contactRoutes);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

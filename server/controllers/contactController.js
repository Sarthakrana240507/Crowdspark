const Contact = require("../models/Contact");

// POST /api/contact — anyone can submit a query, no login required
exports.submitContactQuery = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required." });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const query = await Contact.create({
      name: name.trim(),
      email: email.trim(),
      subject: subject?.trim() || "General Inquiry",
      message: message.trim(),
    });

    res.status(201).json({ message: "Your message has been submitted successfully.", query });
  } catch (err) {
    console.error("❌ Error submitting contact query:", err);
    res.status(500).json({ message: "Failed to submit your message. Please try again." });
  }
};

// GET /api/admin/contact — admin only
exports.getAllContactQueries = async (req, res) => {
  try {
    const queries = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json(queries);
  } catch (err) {
    console.error("❌ Error fetching contact queries:", err);
    res.status(500).json({ message: "Failed to fetch contact queries." });
  }
};

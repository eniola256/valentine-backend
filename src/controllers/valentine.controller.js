const Valentine = require("../models/valentine.model");
const generateUniqueCode = require("../utils/generateCode.utils");

exports.getAllValentines = async (req, res) => {
  try {
    const valentines = await Valentine.find();
    res.json(valentines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createValentine = async (req, res) => {
  try {
    const { senderName, receiverName, message, anonymous } = req.body;

    // 1. Validate input
    if (!receiverName || !message) {
      return res.status(400).json({ error: "Receiver name and message are required" });
    }

    // 2. Generate unique code
    const code = await generateUniqueCode();

    // 3. Set expiration (e.g., 7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // 4. Create Valentine record
    const newValentine = await Valentine.create({
      code,
      senderName: senderName || null,
      receiverName,
      message,
      anonymous: !!anonymous,
      expiresAt
    });

    // 5. Return link code
    res.status(201).json({ code: newValentine.code });

  } catch (error) {
    console.error("Error creating Valentine:", error.message);
    res.status(500).json({ error: "Server error" });
  }
};

exports.fetchValentine = async (req, res) => {
  try {
    const { code } = req.params; // 1. Extract the code from the URL

    // 2. Find Valentine in DB
    const valentine = await Valentine.findOne({ code });

    // 3. Handle not found
    if (!valentine) {
      return res.status(404).json({ error: "Valentine link not found" });
    }

    // 4. Handle expired link
    if (valentine.expiresAt < new Date()) {
      return res.status(410).json({ error: "This Valentine link has expired" });
    }

    // 5. Prepare safe response
    const responseData = {
      receiverName: valentine.receiverName,
      message: valentine.message,
      senderName: valentine.anonymous ? null : valentine.senderName,
      anonymous: valentine.anonymous,
      response: valentine.response
    };

    // 6. Return to frontend
    res.status(200).json(responseData);

  } catch (error) {
    console.error("Error fetching Valentine:", error.message);
    res.status(500).json({ error: "Server error" });
  }
};

exports.respondValentine = async (req, res) => {
  try {
    const { code } = req.params; // 1. Identify the Valentine
    const { response } = req.body; // 2. Extract the answer

    // 3. Validate input
    const allowedResponses = ["yes", "no",];
    if (!allowedResponses.includes(response)) {
      return res.status(400).json({ error: "Invalid response. Must be yes or no." });
    }

    // 4. Find the Valentine
    const valentine = await Valentine.findOne({ code });
    if (!valentine) {
      return res.status(404).json({ error: "Valentine link not found." });
    }

    // 5. Check expiration
    if (valentine.expiresAt < new Date()) {
      return res.status(410).json({ error: "This Valentine link has expired." });
    }

    // 6. Prevent multiple responses
    if (valentine.response) {
      return res.status(400).json({ error: "You have already responded to this Valentine." });
    }

    // 7. Update record
    valentine.response = response;
    valentine.respondedAt = new Date();
    await valentine.save();

    // 8. Return success
    res.status(200).json({ message: "Response recorded", response });

  } catch (error) {
    console.error("Error responding to Valentine:", error.message);
    res.status(500).json({ error: "Server error" });
  }
};

// Get valentine result by ID
exports.getValentineResult = async (req, res) => {
  try {
    const { id } = req.params;
    const valentine = await Valentine.findById(id);
    
    if (!valentine) {
      return res.status(404).json({ error: 'Valentine not found' });
    }
    
    res.json(valentine);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.fetchResult = async (req, res) => {
  try {
    const { code } = req.params; // 1. Extract the code from URL

    // 2. Find Valentine in DB
    const valentine = await Valentine.findOne({ code });
    if (!valentine) {
      return res.status(404).json({ error: "Valentine link not found." });
    }

    // 3. Prepare response object
    let status;
    if (valentine.response) {
      status = "answered";
    } else if (valentine.expiresAt < new Date()) {
      status = "expired";
    } else {
      status = "pending";
    }

    const responseData = {
      receiverName: valentine.receiverName,
      message: valentine.message,
      response: valentine.response,      // null if not answered
      respondedAt: valentine.respondedAt, // null if not answered
      status
    };

    // 4. Return JSON
    res.status(200).json(responseData);

  } catch (error) {
    console.error("Error fetching Valentine result:", error.message);
    res.status(500).json({ error: "Server error" });
  }
};

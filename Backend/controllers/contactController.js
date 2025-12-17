import ContactMessage from "../models/contactMessageModel.js";
import dotenv from "dotenv";
dotenv.config();
// Submit a contact message
export const submitContactMessage = async (req, res) => {
  try {
    console.log("=== Contact Message Submission ===");
    console.log("Request body:", req.body);
    
    const { name, email, phone, subject, message } = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      console.log("Validation failed - missing fields");
      return res.status(400).json({ 
        success: false, 
        message: "Please provide all required fields (name, email, subject, message)" 
      });
    }

    // Get userId if user is authenticated (optional)
    const userId = req.user?.id || null;
    console.log("User ID:", userId);

    const contactMessage = new ContactMessage({
      name,
      email,
      phone,
      subject,
      message,
      userId,
      status: 'new'
    });

    console.log("Attempting to save contact message...");
    await contactMessage.save();
    console.log("Contact message saved successfully:", contactMessage._id);

    return res.status(201).json({ 
      success: true, 
      message: "Thank you for contacting us! We'll get back to you soon.",
      contactMessage: {
        id: contactMessage._id,
        name: contactMessage.name,
        email: contactMessage.email,
        subject: contactMessage.subject
      }
    });

  } catch (error) {
    console.error("Submit contact message error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to submit contact message. Please try again later." 
    });
  }
};

// Get all contact messages (Admin only)
export const getAllContactMessages = async (req, res) => {
  try {
    console.log("Fetching all contact messages...");
    const { status } = req.query;
    
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    console.log("Filter:", filter);
    const messages = await ContactMessage.find(filter).sort({ createdAt: -1 });
    console.log(`Found ${messages.length} messages`);

    return res.status(200).json({ 
      success: true, 
      messages,
      count: messages.length
    });

  } catch (error) {
    console.error("Get contact messages error:", error);
    console.error("Error stack:", error.stack);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to fetch contact messages" 
    });
  }
};

// Update contact message status (Admin only)
export const updateMessageStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['new', 'read', 'replied', 'archived'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid status value" 
      });
    }

    const message = await ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ 
        success: false, 
        message: "Contact message not found" 
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: "Status updated successfully",
      contactMessage: message
    });

  } catch (error) {
    console.error("Update message status error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to update message status" 
    });
  }
};

// Delete contact message (Admin only)
export const deleteContactMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const message = await ContactMessage.findByIdAndDelete(id);

    if (!message) {
      return res.status(404).json({ 
        success: false, 
        message: "Contact message not found" 
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: "Contact message deleted successfully" 
    });

  } catch (error) {
    console.error("Delete contact message error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to delete contact message" 
    });
  }
};

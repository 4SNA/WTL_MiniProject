const Complaint = require('../models/Complaint');
const Comment = require('../models/Comment');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const Notification = require('../models/Notification');

// --- Student Controllers ---

exports.createComplaint = async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;
        // The file path will be in req.file.path if multer is used, otherwise handled differently
        const image = req.file ? req.file.filename : null;
        
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Authentication required" });
        }

        const deadline = new Date();
        deadline.setHours(deadline.getHours() + 48); // 48-hour SLA

        const complaintData = {
            title,
            description,
            category,
            priority: priority || 'Medium',
            image,
            user_id: req.user.id,
            deadline
        };
        console.log("Creating complaint with data:", complaintData);
        const complaint = await Complaint.create(complaintData);

        // Create notification for admin
        const admins = await User.findAll({ where: { role: 'admin' } });
        for (const admin of admins) {
            await Notification.create({
                userId: admin.id,
                message: `New complaint raised: ${title}`,
                type: 'NewComplaint'
            });
        }

        res.status(201).json(complaint);
    } catch (error) {
        console.error("Create complaint error:", error);
        res.status(500).json({ message: "Error creating complaint", error: error.message });
    }
};

exports.getStudentComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.findAll({ 
            where: { user_id: req.user.id },
            order: [['created_at', 'DESC']]
        });
        res.status(200).json(complaints);
    } catch (error) {
        res.status(500).json({ message: "Error fetching complaints", error: error.message });
    }
};

exports.updateComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, priority } = req.body;
        
        const complaint = await Complaint.findOne({ where: { id, user_id: req.user.id } });
        
        if (!complaint) {
            return res.status(404).json({ message: "Complaint not found or unauthorized" });
        }
        
        if (complaint.status !== 'Pending') {
            return res.status(400).json({ message: "Can only update pending complaints" });
        }

        await complaint.update({ title, description, category, priority });
        res.status(200).json(complaint);
    } catch (error) {
        res.status(500).json({ message: "Error updating complaint", error: error.message });
    }
};

exports.deleteComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const complaint = await Complaint.findOne({ where: { id, user_id: req.user.id } });
        
        if (!complaint) {
            return res.status(404).json({ message: "Complaint not found or unauthorized" });
        }
        
        if (complaint.status !== 'Pending') {
            return res.status(400).json({ message: "Can only delete pending complaints" });
        }

        await complaint.destroy();
        res.status(200).json({ message: "Complaint deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting complaint", error: error.message });
    }
};

// --- Admin Controllers ---

exports.getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.findAll({
            include: [{ model: Comment }],
            order: [['created_at', 'DESC']]
        });
        res.status(200).json(complaints);
    } catch (error) {
        res.status(500).json({ message: "Error fetching complaints", error: error.message });
    }
};

exports.updateComplaintStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, remark, assigned_to } = req.body;

        const complaint = await Complaint.findByPk(id);
        if (!complaint) {
            return res.status(404).json({ message: "Complaint not found" });
        }

        await complaint.update({ status, assigned_to: assigned_to || complaint.assigned_to });

        if (remark) {
            try {
                await Comment.create({
                    complaint_id: id,
                    admin_remark: remark
                });
            } catch (commentError) {
                console.error("Comment creation failed, but status was updated:", commentError);
                // We don't fail the whole request if only the comment failed, 
                // but we log it.
            }
        }

        // Create notification for student
        await Notification.create({
            userId: complaint.user_id,
            message: `Your complaint #${id} has been updated to ${status}`,
            type: 'StatusUpdate'
        });

        res.status(200).json({ message: "Complaint status updated successfully" });
    } catch (error) {
        console.error("Error updating complaint status:", error);
        res.status(500).json({ message: "Error updating complaint status", error: error.message });
    }
};

exports.bulkUpdateStatus = async (req, res) => {
    try {
        const { ids, status } = req.body;
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ message: "Invalid IDs" });
        }
        await Complaint.update({ status }, { where: { id: ids } });
        
        // Create notifications for students in bulk
        const updatedComplaints = await Complaint.findAll({ where: { id: ids } });
        for (const c of updatedComplaints) {
            await Notification.create({
                userId: c.user_id,
                message: `Your complaint #${c.id} has been updated to ${status} (Bulk Update)`,
                type: 'StatusUpdate'
            });
        }

        res.status(200).json({ message: `${ids.length} complaints updated successfully` });
    } catch (error) {
        res.status(500).json({ message: "Bulk update failed", error: error.message });
    }
};

exports.submitFeedback = async (req, res) => {
    try {
        const { message, email } = req.body;
        const feedback = await Feedback.create({
            message,
            email: email || (req.user ? req.user.email : null)
        });
        res.status(201).json({ message: "Feedback submitted successfully", feedback });
    } catch (error) {
        res.status(500).json({ message: "Feedback submission failed", error: error.message });
    }
};

exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            limit: 20
        });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: "Error fetching notifications", error: error.message });
    }
};

exports.markNotificationsRead = async (req, res) => {
    try {
        await Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
        res.status(200).json({ message: "Notifications marked as read" });
    } catch (error) {
        res.status(500).json({ message: "Error updating notifications", error: error.message });
    }
};

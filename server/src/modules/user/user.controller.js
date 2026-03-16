const UserModel = require("./user.model");
const { userRoles, Status } = require("../../config/constant");

class UserController {
  /**
   * 📋 List all users (Admin only)
   */
  async listAllUsers(req, res, next) {
    try {
      const filter = {};

      if (req.query.role) filter.role = req.query.role;
      if (req.query.status) filter.status = req.query.status;

      const users = await UserModel.find(filter).select("-password");

      return res.status(200).json({
        success: true,
        message: "Users fetched successfully",
        data: users,
      });
    } catch (err) {
      console.error("Error fetching users:", err);
      next(err);
    }
  }

  /**
   * 🔍 Get single user by ID (Admin only)
   */
  async getUserById(req, res, next) {
    try {
      const user = await UserModel.findById(req.params.id).select("-password");
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "User details fetched successfully",
        data: user,
      });
    } catch (err) {
      console.error("Error fetching user:", err);
      next(err);
    }
  }

  /**
   * ✏️ Update user details (Admin only)
   */
  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const { role, status, name, email, phone, address } = req.body;

      // Validate role and status if provided
      if (role && !Object.values(userRoles).includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role value",
        });
      }

      if (status && !Object.values(Status).includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }

      const updatedUser = await UserModel.findByIdAndUpdate(
        id,
        { role, status, name, email, phone, address },
        { new: true, runValidators: true }
      ).select("-password");

      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: updatedUser,
      });
    } catch (err) {
      console.error("Error updating user:", err);
      next(err);
    }
  }

  /**
   * 🗑️ Delete user (Admin only)
   */
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const deletedUser = await UserModel.findByIdAndDelete(id);

      if (!deletedUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "User deleted successfully",
      });
    } catch (err) {
      console.error("Error deleting user:", err);
      next(err);
    }
  }
}

module.exports = new UserController();

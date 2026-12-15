import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";
import userModel from "../models/user.model.js";
import {
  updateProfileSchema,
} from "../validations/user.validation.js";


export const getProfileController = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await userModel.findById(userId);

    if (!user) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        message: Messages.NOT_FOUND,
        success: false,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      message: Messages.USER_FETCHED,
      success: true,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        age: user.age,
        gender: user.gender,
        address: user.address,
        role: user.role,
        profileImage: user.ProfileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });

  } catch (error) {
    console.error("Get Profile Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};




export const updateProfileController = async (req, res) => {
  try {
    const { error, value } = updateProfileSchema.validate(req.body);

    if (error) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        message: error.details.map((detail) => detail.message),
        success: false,
      });
    }

    const userId = req.user.userId;

    

    const updateData = { ...value };

    if (updateData.profileImage !== undefined) {
      updateData.ProfileImage = updateData.profileImage;
      delete updateData.profileImage;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        message: " provide at least one field to update",
        success: false,
      });
    }

    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        message: Messages.NOT_FOUND,
        success: false,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      message: Messages.USER_UPDATED,
      success: true,
      user: {
        _id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        age: updatedUser.age,
        gender: updatedUser.gender,
        address: updatedUser.address,
        role: updatedUser.role,
        profileImage: updatedUser.ProfileImage,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });

  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

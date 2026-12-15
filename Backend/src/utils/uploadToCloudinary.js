import { Readable } from "stream";
import { pipeline } from "stream/promises";
import { randomUUID } from "crypto";
import { extname } from "path";

import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = (
  fileBuffer,
  folder = "EduPay",
  { resourceType = "image", publicId } = {},
) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        ...(publicId ? { public_id: publicId } : {}),
        timeout: 30000,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    pipeline(Readable.from([fileBuffer]), uploadStream).catch(reject);
  });
};

export const uploadLessonFile = async (file, fieldName) => {
  const extension = extname(file.originalname).toLowerCase();
  const publicId = `${fieldName}-${randomUUID()}${extension}`;
  const result = await uploadToCloudinary(
    file.buffer,
    "EduPay/lessons",
    { resourceType: "raw", publicId },
  );

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export const deleteCloudinaryRawFile = async (publicId) =>
  cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
  });

export const extractCloudinaryRawPublicId = (fileUrl) => {
  if (typeof fileUrl !== "string" || !fileUrl.includes("res.cloudinary.com")) {
    return "";
  }

  const match = fileUrl.match(/\/raw\/upload\/(?:v\d+\/)?(.+?)(?:\?.*)?$/);
  return match?.[1] ? decodeURIComponent(match[1]) : "";
};

export const getCloudinaryPrivateDownloadUrl = (publicId) =>
  cloudinary.utils.private_download_url(publicId, "", {
    resource_type: "raw",
    type: "upload",
  });

export default uploadToCloudinary;

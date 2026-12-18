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
  const publicId = `${fieldName}-${randomUUID()}${extname(
    file.originalname,
  ).toLowerCase()}`;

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
export const uploadAssignmentFile = async (file, format) => {
  const resourceType = format === "video" ? "video" : "raw";
  const extension = extname(file.originalname).toLowerCase();
  const publicId = `assignment-${randomUUID()}${
    resourceType === "raw" ? extension : ""
  }`;

  const result = await uploadToCloudinary(
    file.buffer,
    "EduPay/assignments",
    {
      resourceType,
      publicId,
    },
  );

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};
export const deleteCloudinaryVideoFile = (publicId) =>
  cloudinary.uploader.destroy(publicId, {
    resource_type: "video",
  });

export const deleteCloudinaryAssignmentFile = (publicId, format) => {
  if (!publicId) return null;

  return format === "video"
    ? deleteCloudinaryVideoFile(publicId)
    : deleteCloudinaryRawFile(publicId);
};
export const deleteCloudinaryRawFile = (publicId) =>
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

export const getCloudinaryLessonFileResponse = async (publicId, fileUrl) => {
  const upstreamUrl = publicId
    ? cloudinary.utils.private_download_url(publicId, "", {
        resource_type: "raw",
        type: "upload",
      })
    : fileUrl;

  return fetch(upstreamUrl);
};

export const sanitizePdfFilename = (filename) => {
  const cleaned = String(filename || "lesson-resource.pdf")
    .replace(/["\r\n\\/]/g, "_")
    .trim();

  if (!cleaned) {
    return "lesson-resource.pdf";
  }

  return cleaned.toLowerCase().endsWith(".pdf")
    ? cleaned
    : `${cleaned}.pdf`;
};

export const resolveLessonResource = (lesson, resourceId) => {
  const resources = Array.isArray(lesson.resources) ? lesson.resources : [];

  if (resourceId) {
    const matchedResource = resources.find(
      (resource) =>
        resource._id?.toString() === resourceId ||
        resource.publicId === resourceId,
    );

    if (matchedResource) {
      return {
        name: matchedResource.name,
        url: matchedResource.url,
        publicId: matchedResource.publicId,
      };
    }

    if (lesson.resourcePublicId === resourceId && lesson.resourceUrl) {
      return {
        name: lesson.title,
        url: lesson.resourceUrl,
        publicId: lesson.resourcePublicId,
      };
    }

    return null;
  }

  if (resources.length > 0) {
    return {
      name: resources[0].name,
      url: resources[0].url,
      publicId: resources[0].publicId,
    };
  }

  if (lesson.resourceUrl) {
    return {
      name: lesson.title,
      url: lesson.resourceUrl,
      publicId: lesson.resourcePublicId,
    };
  }

  if (lesson.format === "resources" && lesson.videoUrl) {
    return {
      name: lesson.title,
      url: lesson.videoUrl,
      publicId: extractCloudinaryRawPublicId(lesson.videoUrl),
    };
  }

  return null;
};

export default uploadToCloudinary;

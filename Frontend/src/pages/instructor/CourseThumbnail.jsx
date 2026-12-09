import { ImagePlus } from "lucide-react";
import { toast } from "react-toastify";

import api from "../../service/api";
import { API_URL } from "../../service/apiConstant.jsx";

const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;

function CourseThumbnail({
  thumbnail,
  isUploading,
  onUploadingChange,
  onUploaded,
}) {
  const handleThumbnail = async (e) => {
    const input = e.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      input.value = "";
      return;
    }

    if (file.size > MAX_THUMBNAIL_SIZE) {
      toast.error("Image size must be less than 5 MB.");
      input.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("thumbnail", file);

    onUploadingChange(true);

    try {
      const response = await api.post(API_URL.Course.uploadThumbnail, formData);
      onUploaded(response.data.data.thumbnail);
      toast.success("Course thumbnail uploaded successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Course thumbnail upload failed.",
      );
    } finally {
      onUploadingChange(false);
      input.value = "";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <h2 className="font-semibold text-sm">Course thumbnail</h2>

      <div className="mt-4 h-40 rounded-lg bg-violet-100 flex items-center justify-center overflow-hidden">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt="Course thumbnail"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xs font-semibold text-violet-600">
            COURSE IMAGE
          </span>
        )}
      </div>

      <p className="text-[10px] text-gray-400 mt-3">
        Recommended: 16:9 image
      </p>

      <label
        className={`inline-flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-2.5 mt-4 text-xs text-violet-600 ${
          isUploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <ImagePlus size={14} />
        {isUploading ? "Uploading..." : "Upload image"}

        <input
          type="file"
          accept="image/*"
          onChange={handleThumbnail}
          disabled={isUploading}
          className="hidden"
        />
      </label>
    </div>
  );
}

export default CourseThumbnail;

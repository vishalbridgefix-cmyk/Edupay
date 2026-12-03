
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ImagePlus, Check, Eye, CircleAlert } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import api from "../../service/api";

import {
  createCourse,
  updateCourse as updateCourseAPI,
  fetchCourseById,
  fetchMyCourses,
  publishCourse,
  draftCourse,
} from "../../store/slice/instructorSlice";

import {
  learningOutcomes,
  courseFields,
  visibilityOptions,
  enrollmentOptions,
  initialVisibility,
  initialEnrollment,
} from "../../helper/courseBuilderData";

import {
  COURSE_CHECKLIST,
  COURSE_STATUS,
  COURSE_MESSAGES,
  COURSE_STEPS,
  COURSE_LEVELS,
} from "../../enums/courseEnums";

const cloneData = (data) => JSON.parse(JSON.stringify(data));

function CourseBuilder() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { courseDetails } = useSelector((state) => state.instructor);

  const [loading, setLoading] = useState(false);
  const [thumbnailLoading, setThumbnailLoading] = useState(false);

  const [step, setStep] = useState(COURSE_STEPS.DETAILS);

  useEffect(() => {
    if (location.state?.showPreview) {
      setStep(COURSE_STEPS.PREVIEW);
    }
  }, [location.state?.showPreview]);

  const hasEditedCourse = useRef(false);

  const selectedCourse = location.state?.selectedCourse;
  const isEditing = Boolean(selectedCourse?._id || selectedCourse?.id);

  const [course, setCourse] = useState(() =>
    selectedCourse
      ? {
          ...selectedCourse,
          level: selectedCourse.difficultyLevel || selectedCourse.level || "",
          duration: selectedCourse.duration ?? "",
        }
      : {
          title: "",
          shortDescription: "",
          category: "",
          level: "",
          duration: "",
          description: "",
          price: "",
          thumbnail: "",
        },
  );

  useEffect(() => {
    const courseId = selectedCourse?._id || selectedCourse?.id;

    if (!courseId) return;

    const loadCourse = async () => {
      try {
        await dispatch(fetchCourseById(courseId));
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            error.message ||
            COURSE_MESSAGES.COURSE_FETCH_FAILED,
        );
      }
    };

    loadCourse();
  }, [dispatch, selectedCourse?._id, selectedCourse?.id]);

  useEffect(() => {
    if (
      courseDetails &&
      !hasEditedCourse.current &&
      courseDetails._id === (selectedCourse?._id || selectedCourse?.id)
    ) {
      setCourse((prev) => ({
        ...prev,
        ...courseDetails,
        level: courseDetails.difficultyLevel || courseDetails.level || "",
        duration: courseDetails.duration ?? "",
      }));
    }
  }, [courseDetails, selectedCourse?._id, selectedCourse?.id]);

  const [modules] = useState(() => {
    if (Array.isArray(location.state?.modules)) {
      return cloneData(location.state.modules);
    }

    if (Array.isArray(selectedCourse?.modules)) {
      return cloneData(selectedCourse.modules);
    }

    return [];
  });

  const [visibility, setVisibility] = useState(
    selectedCourse?.visibility || initialVisibility,
  );

  const [enrollment, setEnrollment] = useState(
    selectedCourse?.enrollment || initialEnrollment,
  );

  const totalLessons = modules.reduce(
    (total, module) => total + (module.lessons?.length || 0),
    0,
  );

  const checklist = [
    {
      title: COURSE_CHECKLIST.TITLE_DESCRIPTION,
      completed: Boolean(course.title?.trim() && course.description?.trim()),
    },
    {
      title: COURSE_CHECKLIST.THUMBNAIL,
      completed: Boolean(course.thumbnail),
    },
    {
      title: COURSE_CHECKLIST.MODULE,
      completed: modules.length > 0,
    },
    {
      title: COURSE_CHECKLIST.LESSON_CONTENT,
      completed:
        totalLessons > 0 &&
        modules.every((module) =>
          module.lessons?.every((lesson) => lesson.title?.trim()),
        ),
    },
    {
      title: COURSE_CHECKLIST.LEARNING_OUTCOMES,
      completed: learningOutcomes.length > 0,
    },
    {
      title: COURSE_CHECKLIST.PRICING_ACCESS,
      completed: Boolean(visibility && enrollment),
    },
  ];

  const completedCount = checklist.filter((item) => item.completed).length;

  const updateCourseField = (e) => {
    const { name, value } = e.target;

    hasEditedCourse.current = true;

    setCourse((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Upload Course Thumbnail to Cloudinary
  const handleThumbnail = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("thumbnail", file);

    setThumbnailLoading(true);

    try {
      const response = await api.post(
        "/upload/course-thumbnail",
        formData,
      );

      const thumbnailUrl = response.data.data.thumbnail;

      hasEditedCourse.current = true;

      setCourse((prev) => ({
        ...prev,
        thumbnail: thumbnailUrl,
      }));

      toast.success("Course thumbnail uploaded successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Course thumbnail upload failed.",
      );
    } finally {
      setThumbnailLoading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (status) => {
    if (thumbnailLoading) {
      toast.info("Please wait for thumbnail upload to complete.");
      return;
    }

    if (!course.title?.trim()) {
      toast.error(COURSE_MESSAGES.TITLE_REQUIRED);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    if (!course.description?.trim() || course.description.trim().length < 10) {
      toast.error(COURSE_MESSAGES.DESCRIPTION_REQUIRED);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    if (!course.category?.trim()) {
      toast.error(COURSE_MESSAGES.CATEGORY_REQUIRED);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    if (!COURSE_LEVELS.includes(course.level)) {
      toast.error(COURSE_MESSAGES.INVALID_LEVEL);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    const duration = Number(course.duration);

    if (!course.duration || !Number.isFinite(duration) || duration < 1) {
      toast.error(COURSE_MESSAGES.INVALID_DURATION);
      setStep(COURSE_STEPS.DETAILS);
      return;
    }

    const courseData = {
      title: course.title.trim(),
      description: course.description.trim(),
      category: course.category.trim(),
      difficultyLevel: course.level,
      duration,
      thumbnail: course.thumbnail || "",
      price: Number(course.price || 0),
    };

    setLoading(true);

    try {
      let savedCourse;

      if (isEditing) {
        const courseId = selectedCourse._id || selectedCourse.id;
        savedCourse = await dispatch(updateCourseAPI(courseId, courseData));
      } else {
        savedCourse = await dispatch(createCourse(courseData));
      }

      const courseId =
        savedCourse?._id ||
        savedCourse?.id ||
        savedCourse?.course?._id ||
        savedCourse?.data?._id;

      if (!courseId) {
        throw new Error(COURSE_MESSAGES.COURSE_ID_MISSING);
      }

      if (
        status === COURSE_STATUS.PUBLISHED &&
        selectedCourse?.status !== COURSE_STATUS.PUBLISHED
      ) {
        await dispatch(publishCourse(courseId));
      } else if (
        isEditing &&
        selectedCourse?.status === COURSE_STATUS.PUBLISHED &&
        status !== COURSE_STATUS.PUBLISHED
      ) {
        await dispatch(draftCourse(courseId));
      }

      await dispatch(fetchMyCourses());

      const successMessage =
        status === COURSE_STATUS.PUBLISHED
          ? COURSE_MESSAGES.COURSE_PUBLISHED
          : isEditing
            ? COURSE_MESSAGES.COURSE_UPDATED
            : COURSE_MESSAGES.DRAFT_SAVED;

      toast.success(successMessage);
      navigate("/instructor/my-courses");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          COURSE_MESSAGES.COURSE_SAVE_FAILED,
      );
    } finally {
      setLoading(false);
    }
  };

  const openCurriculum = () => {
    if (!course.title?.trim()) {
      toast.error(COURSE_MESSAGES.TITLE_REQUIRED_FOR_CURRICULUM);
      return;
    }

    navigate("/instructor/curriculum", {
      state: {
        selectedCourse: {
          ...course,
          ...(isEditing ? { id: selectedCourse._id || selectedCourse.id } : {}),
          visibility,
          enrollment,
        },
        modules: cloneData(modules),
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {step === COURSE_STEPS.DETAILS
            ? isEditing
              ? "Edit course"
              : "Create a new course"
            : "Preview and publish"}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          {step === COURSE_STEPS.DETAILS
            ? isEditing
              ? "Update your course information and details."
              : "Start with the course information learners will see before enrolling."
            : "Review the learner experience before making your course available."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStep(COURSE_STEPS.DETAILS)}
          className={`rounded-full px-4 py-2 text-xs font-medium ${
            step === COURSE_STEPS.DETAILS
              ? "bg-violet-600 text-white"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          1. Course details
        </button>

        <button
          onClick={openCurriculum}
          className="rounded-full px-4 py-2 text-xs font-medium bg-white text-gray-500"
        >
          2. Curriculum
        </button>

        <button
          onClick={() => setStep(COURSE_STEPS.PREVIEW)}
          className={`rounded-full px-4 py-2 text-xs font-medium ${
            step === COURSE_STEPS.PREVIEW
              ? "bg-violet-600 text-white"
              : "bg-white text-gray-500"
          }`}
        >
          3. Preview & publish
        </button>
      </div>

      {step === COURSE_STEPS.DETAILS && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5 sm:p-6">
            <h2 className="font-semibold text-gray-900">Course information</h2>

            <p className="text-xs text-gray-400 mt-1 mb-7">
              Add a clear title, description and learning outcomes.
            </p>

            <div className="space-y-5">
              {courseFields.map(([name, label]) => (
                <div key={name}>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    {label}
                  </label>

                  {name === "level" ? (
                    <select
                      name="level"
                      value={course.level || ""}
                      onChange={updateCourseField}
                      className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500 bg-white"
                    >
                      <option value="" disabled>
                        Select course level
                      </option>

                      {COURSE_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  ) : name === "duration" ? (
                    <input
                      type="number"
                      name="duration"
                      value={course.duration ?? ""}
                      onChange={updateCourseField}
                      min="1"
                      step="1"
                      placeholder="Enter duration in hours"
                      className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  ) : (
                    <input
                      name={name}
                      value={course[name] || ""}
                      onChange={updateCourseField}
                      className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  )}
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Course description
                </label>

                <textarea
                  name="description"
                  value={course.description || ""}
                  onChange={updateCourseField}
                  rows={4}
                  minLength={10}
                  placeholder="Enter at least 10 characters"
                  className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none resize-none focus:border-violet-500"
                />

                <p className="text-[10px] text-gray-400 mt-1">
                  Minimum 10 characters required.
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-3 mt-7 pt-5 border-t border-gray-100">
              <button
                onClick={() => handleSave(COURSE_STATUS.DRAFT)}
                disabled={loading || thumbnailLoading}
                className="border border-gray-200 rounded-lg px-6 py-3 text-xs font-semibold disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save draft"}
              </button>

              <button
                onClick={openCurriculum}
                className="bg-violet-600 text-white rounded-lg px-6 py-3 text-xs font-semibold"
              >
                Continue to Curriculum →
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h2 className="font-semibold text-sm">Course thumbnail</h2>

              <div className="mt-4 h-40 rounded-lg bg-violet-100 flex items-center justify-center overflow-hidden">
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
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
                  thumbnailLoading
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                <ImagePlus size={14} />
                {thumbnailLoading ? "Uploading..." : "Upload image"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnail}
                  disabled={thumbnailLoading}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <h2 className="font-semibold text-sm">Learning outcomes</h2>

              <div className="bg-white rounded-xl border border-gray-100 p-5 min-h-[300px]">
                <div className="space-y-5 mt-6">
                  {learningOutcomes.map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Check size={12} />
                      </span>

                      <p className="text-xs text-gray-600">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === COURSE_STEPS.PREVIEW && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5 sm:p-6 space-y-6">
            <div className="bg-violet-100 rounded-xl p-6 sm:p-8">
              <p className="text-[10px] font-semibold text-violet-600 uppercase">
                {course.category}
              </p>

              <h2 className="text-xl font-bold text-gray-900 mt-4">
                {course.title}
              </h2>

              <p className="text-xs text-gray-500 mt-3">
                {course.level} · {course.duration} hours · {totalLessons}{" "}
                lessons
              </p>

              <button
                onClick={() => toast.info(COURSE_MESSAGES.LEARNER_PREVIEW)}
                className="flex items-center gap-2 bg-white text-violet-600 rounded-full px-4 py-2 text-xs mt-5"
              >
                <Eye size={14} />
                Preview as learner
              </button>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                What learners will study
              </h2>

              <p className="text-xs text-gray-400 mt-2">
                {course.shortDescription}
              </p>

              <div className="space-y-3 mt-5">
                {modules.length > 0 ? (
                  modules.map((module, index) => (
                    <div
                      key={module.id}
                      className="bg-gray-50 rounded-lg p-4 flex gap-4"
                    >
                      <span className="text-xs font-semibold text-violet-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="flex-1">
                        <h3 className="text-xs font-semibold">
                          {module.title}
                        </h3>

                        <p className="text-[10px] text-gray-400 mt-2">
                          {module.lessons?.length || 0} lessons
                        </p>

                        {module.lessons?.length > 0 && (
                          <ul className="mt-3 space-y-2">
                            {module.lessons.map((lesson) => (
                              <li
                                key={lesson.id}
                                className="flex justify-between gap-3 text-[10px] text-gray-500"
                              >
                                <span>{lesson.title}</span>
                                <span className="shrink-0">
                                  {lesson.duration ||
                                    lesson.type ||
                                    lesson.format ||
                                    ""}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-gray-50 rounded-lg p-5 text-xs text-gray-400">
                    No curriculum modules added yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <h2 className="font-semibold text-sm">Publish checklist</h2>

              <div className="space-y-5 mt-6">
                {checklist.map((item) => (
                  <div key={item.title} className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        item.completed
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-orange-50 text-orange-500"
                      }`}
                    >
                      {item.completed ? (
                        <Check size={12} />
                      ) : (
                        <CircleAlert size={12} />
                      )}
                    </span>

                    <p className="text-xs text-gray-600">{item.title}</p>
                  </div>
                ))}
              </div>

              <span className="inline-block mt-6 bg-orange-50 text-orange-600 rounded-full px-3 py-1.5 text-[10px]">
                {completedCount} of {checklist.length} complete
              </span>
            </div>

            <PublishingOptions
              visibility={visibility}
              setVisibility={setVisibility}
              enrollment={enrollment}
              setEnrollment={setEnrollment}
              onPublish={() => handleSave(COURSE_STATUS.PUBLISHED)}
              isEditing={isEditing}
              loading={loading || thumbnailLoading}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function PublishingOptions({
  visibility,
  setVisibility,
  enrollment,
  setEnrollment,
  onPublish,
  isEditing,
  loading,
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <h2 className="font-semibold text-sm">Publishing options</h2>

      <label className="block text-[10px] text-gray-500 mt-6 mb-3">
        Course visibility
      </label>

      <div className="flex gap-2">
        {visibilityOptions.map((item) => (
          <button
            key={item}
            onClick={() => setVisibility(item)}
            className={`rounded-full px-5 py-2 text-xs ${
              visibility === item ? "bg-violet-600 text-white" : "text-gray-500"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <label className="block text-[10px] text-gray-500 mt-6 mb-3">
        Enrollment
      </label>

      <select
        value={enrollment}
        onChange={(e) => setEnrollment(e.target.value)}
        className="w-full bg-violet-50 rounded-lg px-3 py-3 text-xs text-violet-600 outline-none"
      >
        {enrollmentOptions.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <p className="text-[10px] text-gray-400 mt-6">
        After publishing, learners can discover and enroll in this course.
      </p>

      <button
        onClick={onPublish}
        disabled={loading}
        className="w-full bg-violet-600 text-white rounded-lg py-3 mt-7 text-xs font-semibold disabled:opacity-50"
      >
        {loading ? "Saving..." : isEditing ? "Update course" : "Publish course"}
      </button>

      <p className="text-[10px] text-gray-400 mt-4">
        You can unpublish or edit the course later.
      </p>
    </div>
  );
}

export default CourseBuilder;


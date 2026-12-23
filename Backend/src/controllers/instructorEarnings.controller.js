import moment from "moment";
import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

const PLATFORM_COMMISSION_RATE = 10;

export const getInstructorEarnings = async (req, res) => {
  try {
    const instructorId = req.user?.userId;

    const courses = await Course.find({
      instructor: instructorId,
    }).select("_id title price");

    const courseIds = courses.map((course) => course._id);

    const enrollments = await Enrollment.find({
      course: { $in: courseIds },
    })
      .populate("course", "title price")
      .sort({ createdAt: -1 });

    const totalEnrollments = enrollments.length;

    const estimatedRevenue = enrollments.reduce(
      (total, enrollment) => total + (enrollment.course?.price || 0),
      0,
    );

    const platformFee = Number(
      (estimatedRevenue * (PLATFORM_COMMISSION_RATE / 100)).toFixed(2),
    );

    const instructorEarnings = Number(
      (estimatedRevenue - platformFee).toFixed(2),
    );

    const monthlyRevenue = Array.from({ length: 12 }).map((_, i) => {
      const date = moment().subtract(11 - i, "months");

      return {
        month: date.format("MMM YYYY"),
        monthKey: date.format("YYYY-MM"),
        revenue: 0,
        platformFee: 0,
        instructorEarnings: 0,
        totalEnrollments: 0,
      };
    });

    const monthlyRevenueMap = new Map(
      monthlyRevenue.map((item) => [item.monthKey, item]),
    );

    const monthlyEnrollments = {};
    const courseEnrollmentMap = new Map();

    courses.forEach((course) => {
      courseEnrollmentMap.set(course._id.toString(), {
        courseId: course._id,
        courseTitle: course.title,
        price: course.price,
        totalEnrollments: 0,
        estimatedRevenue: 0,
        platformFee: 0,
        instructorEarnings: 0,
      });
    });

    enrollments.forEach((enrollment) => {
      const month = moment(enrollment.createdAt).format("MMM YYYY");
      const monthKey = moment(enrollment.createdAt).format("YYYY-MM");
      const coursePrice = enrollment.course?.price || 0;

      monthlyEnrollments[month] = (monthlyEnrollments[month] || 0) + 1;

      const monthlyData = monthlyRevenueMap.get(monthKey);

      if (monthlyData) {
        monthlyData.revenue += coursePrice;
        monthlyData.totalEnrollments += 1;
      }

      const courseData = courseEnrollmentMap.get(
        enrollment.course?._id.toString(),
      );

      if (courseData) {
        courseData.totalEnrollments += 1;
        courseData.estimatedRevenue += coursePrice;
      }
    });

    monthlyRevenue.forEach((item) => {
      item.platformFee = Number(
        (item.revenue * (PLATFORM_COMMISSION_RATE / 100)).toFixed(2),
      );

      item.instructorEarnings = Number(
        (item.revenue - item.platformFee).toFixed(2),
      );

      item.revenue = Number(item.revenue.toFixed(2));
    });

    const courseEnrollments = Array.from(courseEnrollmentMap.values()).map(
      (course) => {
        course.platformFee = Number(
          (course.estimatedRevenue * (PLATFORM_COMMISSION_RATE / 100)).toFixed(
            2,
          ),
        );

        course.instructorEarnings = Number(
          (course.estimatedRevenue - course.platformFee).toFixed(2),
        );

        return course;
      },
    );

    const purchaseHistory = enrollments.map((enrollment) => ({
      purchaseId: enrollment._id,
      date: enrollment.createdAt,
      method: enrollment.paymentMethod,
      status: enrollment.status,
      amount: enrollment.course?.price || 0,
    }));

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Instructor earnings fetched successfully",
      data: {
        totalEnrollments,
        estimatedRevenue,
        platformCommissionRate: PLATFORM_COMMISSION_RATE,
        platformFee,
        instructorEarnings,
        monthlyEnrollments,
        monthlyRevenue,
        courseEnrollments,
        purchaseHistory,
      },
    });
  } catch (error) {
    console.error("Get Instructor Earnings Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch earnings",
    });
  }
};

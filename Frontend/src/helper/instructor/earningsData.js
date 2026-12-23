export const getEarningsStats = (earnings) => [
  {
    title: "Gross Revenue",
    value: `₹${(earnings?.estimatedRevenue || 0).toLocaleString("en-IN")}`,
    change: "Estimated from enrollments",
    icon: "DollarSign",
    color: "text-green-600",
  },
  {
    title: "Your Earnings",
    value: `₹${(earnings?.instructorEarnings || 0).toLocaleString("en-IN")}`,
    change: `After ${earnings?.platformCommissionRate ?? 10}% platform commission`,
    icon: "DollarSign",
    color: "text-blue-600",
  },
  {
    title: "Pending Payout",
    value: "Not Available",
    change: "Payout data not available",
    icon: "DollarSign",
    color: "text-orange-600",
  },
  {
    title: "Total Enrollments",
    value: (earnings?.totalEnrollments || 0).toLocaleString("en-IN"),
    change: "Total course enrollments",
    icon: "Users",
    color: "text-purple-600",
  },
];

export const payoutAccount = {
  pendingAmount: "Not Available",
  status: "Not Available",
  bankName: "Not Available",
  accountNumber: "Not Available",
  expectedArrival: "Not Available",
};

export const payoutHistory = [];

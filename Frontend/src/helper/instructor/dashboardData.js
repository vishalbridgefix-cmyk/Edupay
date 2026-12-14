
export const instructorStats = [
  {
    title: "Total learners",
    value: "2,840",
    change: "+18.6% this month",
    icon: "Users",
    color: "text-green-600",
  },
  {
    title: "Published courses",
    value: "12",
    change: "+2 new courses",
    icon: "BookOpen",
    color: "text-violet-600",
  },
  {
    title: "Course rating",
    value: "4.9 / 5.0",
    change: "+0.3 this quarter",
    icon: "Star",
    color: "text-orange-500",
  },
  {
    title: "Monthly earnings",
    value: "$8,420",
    change: "+12.5% last month",
    icon: "DollarSign",
    color: "text-green-600",
  },
];

export const learnerStats = [
  instructorStats[0],
  {
    title: "Active this week",
    value: "1,920",
    change: "+12.4% this week",
    icon: "Users",
    color: "text-green-600",
  },
  {
    title: "At risk",
    value: "124",
    change: "Needs attention",
    icon: "Star",
    color: "text-orange-500",
  },
  {
    title: "Avg. completion",
    value: "76%",
    change: "+5.2% this month",
    icon: "BookOpen",
    color: "text-violet-600",
  },
];

export const learnerEngagementData = {
  months: [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ],
  enrollment: [35, 45, 40, 55, 50, 65, 60, 72, 68, 80, 75, 90],
  completion: [20, 28, 25, 38, 35, 45, 42, 55, 50, 65, 60, 75],
};

export const recentActivities = [
  {
    title: "New enrollment - React Pro",
    time: "2 min ago",
    color: "bg-green-500",
  },
  {
    title: "New review - UX Foundations",
    time: "1 hour ago",
    color: "bg-orange-500",
  },
  {
    title: "Assignment submitted - Alex M.",
    time: "3 hours ago",
    color: "bg-violet-500",
  },
  {
    title: "Course completed - Jamie R.",
    time: "Yesterday",
    color: "bg-blue-500",
  },
];

export const topCourses = [
  {
    name: "React.js: From Zero to Production",
    enrollments: "1,240",
    rating: "4.9 / 5",
    completion: "82%",
    revenue: "$4,560",
  },
  {
    name: "Product Design Fundamentals",
    enrollments: "860",
    rating: "4.8 / 5",
    completion: "76%",
    revenue: "$3,440",
  },
  {
    name: "Node.js Backend Mastery",
    enrollments: "740",
    rating: "4.9 / 5",
    completion: "71%",
    revenue: "$2,980",
  },
];

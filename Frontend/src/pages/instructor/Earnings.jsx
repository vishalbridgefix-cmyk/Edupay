import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Circle } from "lucide-react";

import StatsCards from "../../components/dashboard/StatsCards.jsx";

import { fetchInstructorEarnings } from "../../store/slice/instructorSlice.jsx";

import {
  getEarningsStats,
  payoutAccount,
  payoutHistory,
} from "../../helper/instructor/earningsData.js";

function Earnings() {
  const dispatch = useDispatch();

  const [selectedPeriod, setSelectedPeriod] = useState("12 months");
  const [loading, setLoading] = useState(false);

  const earnings = useSelector((state) => state.instructor.earnings);

  useEffect(() => {
    dispatch(fetchInstructorEarnings(setLoading));
  }, [dispatch]);

  const earningsStats = getEarningsStats(earnings);

  // Monthly Revenue Data
  const periodMonths = Number.parseInt(selectedPeriod, 10);

  const chartData = (earnings?.monthlyRevenue || [])
    .slice(-periodMonths)
    .map((item) => ({
      month: item.month,
      shortMonth: item.month?.split(" ")[0],
      revenue: Number(item.revenue) || 0,
    }));

  const maxRevenue = Math.max(...chartData.map((item) => item.revenue), 1);

  const getX = (index) =>
    chartData.length === 1 ? 375 : 45 + (index * 660) / (chartData.length - 1);

  const getY = (value) => 240 - (value / maxRevenue) * 200;

  const getPoints = () =>
    chartData
      .map((item, index) => `${getX(index)},${getY(item.revenue)}`)
      .join(" ");

  return (
    <div className="space-y-5">
      <StatsCards stats={earningsStats} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-gray-800">
                Revenue Overview
              </h2>

              <p className="text-[11px] text-gray-400 mt-1">
                Monthly earnings performance
              </p>
            </div>

            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-600 outline-none"
            >
              <option>12 months</option>
              <option>6 months</option>
              <option>3 months</option>
            </select>
          </div>

          <div className="flex gap-2 items-center mt-4 text-xs text-green-600">
            <Circle size={9} fill="currentColor" strokeWidth={0} />
            <span>Revenue</span>
          </div>

          <div className="mt-4 border border-gray-100 rounded-xl p-3">
            {chartData.length > 0 ? (
              <svg viewBox="0 0 720 280" className="w-full h-auto">
                {[40, 80, 120, 160, 200, 240].map((y, index) => (
                  <g key={y}>
                    <line x1="45" y1={y} x2="705" y2={y} stroke="#eeeeF5" />

                    <text
                      x="35"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="#9ca3af"
                    >
                      ₹
                      {Math.round(
                        maxRevenue - (index * maxRevenue) / 5,
                      ).toLocaleString("en-IN")}
                    </text>
                  </g>
                ))}

                {chartData.map((item, index) => (
                  <text
                    key={item.month}
                    x={getX(index)}
                    y="265"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#9ca3af"
                  >
                    {item.shortMonth}
                  </text>
                ))}

                {chartData.length > 1 && (
                  <polyline
                    points={getPoints()}
                    fill="none"
                    stroke="#20b8a6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {chartData.map((item, index) => (
                  <circle
                    key={item.month}
                    cx={getX(index)}
                    cy={getY(item.revenue)}
                    r="3.5"
                    fill="#20b8a6"
                  />
                ))}
              </svg>
            ) : (
              <div className="h-[280px] flex items-center justify-center">
                <p className="text-sm text-gray-400">
                  Revenue data is not available yet.
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-800">
            Payout Account
          </h2>

          <p className="text-[11px] text-gray-400 mt-1">
            Your next scheduled payout
          </p>

          <div className="mt-5">
            <p className="text-xs text-gray-400">Pending Payout</p>

            <h3 className="text-2xl font-semibold text-gray-800 mt-1">
              {payoutAccount.pendingAmount}
            </h3>

            <span className="inline-block mt-2 rounded-full bg-yellow-50 px-3 py-1 text-xs font-medium text-yellow-700">
              {payoutAccount.status}
            </span>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 space-y-4">
            <div>
              <p className="text-[11px] text-gray-400">Bank Account</p>
              <p className="text-sm font-medium text-gray-700 mt-1">
                {payoutAccount.accountNumber}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-gray-400">Expected Arrival</p>
              <p className="text-sm font-medium text-gray-700 mt-1">
                {payoutAccount.expectedArrival}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="p-5">
          <h2 className="text-sm font-semibold text-gray-800">
            Payout History
          </h2>

          <p className="text-[11px] text-gray-400 mt-1">
            Your previous payout transactions
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-650px text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Payout ID</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Method</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {payoutHistory.length > 0 ? (
                payoutHistory.map((payout) => (
                  <tr key={payout.id}>
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {payout.id}
                    </td>

                    <td className="px-5 py-4 text-gray-500">{payout.date}</td>

                    <td className="px-5 py-4 text-gray-500">{payout.method}</td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {payout.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right font-medium text-gray-800">
                      {payout.amount}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-8 text-center text-gray-400"
                  >
                    No payout history available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {loading && (
        <p className="text-xs text-gray-400 text-center">
          Updating earnings...
        </p>
      )}
    </div>
  );
}

export default Earnings;

"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { formatWon, type TaxResult } from "@/lib/taxCalculator";

type TaxResultChartProps = {
  result: TaxResult;
};

const COLORS = ["#3182F6", "#E5E8EB"];

export default function TaxResultChart({ result }: TaxResultChartProps) {
  const totalTax = result.monthlyGross - result.netMonthly;
  const data = [
    { name: "실수령액", value: result.netMonthly },
    { name: "공제·세금", value: totalTax },
  ];

  return (
    <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-between">
      <div className="relative h-64 w-full max-w-xs">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={72}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatWon(Number(value))}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E5E8EB",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-gray-400">실수령 비율</span>
          <span className="text-2xl font-bold text-gray-900">
            {(100 - result.taxRatio).toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="grid w-full flex-1 grid-cols-2 gap-3">
        <div className="rounded-2xl bg-blue-50 p-4">
          <p className="text-xs text-blue-600">월 실수령액</p>
          <p className="mt-1 text-lg font-bold text-blue-700">
            {formatWon(result.netMonthly)}
          </p>
        </div>
        <div className="rounded-2xl bg-gray-100 p-4">
          <p className="text-xs text-gray-500">월 공제 합계</p>
          <p className="mt-1 text-lg font-bold text-gray-800">
            {formatWon(result.totalDeductions)}
          </p>
        </div>
        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-xs text-gray-500">연 실수령액</p>
          <p className="mt-1 text-base font-semibold text-gray-800">
            {formatWon(result.netAnnual)}
          </p>
        </div>
        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-xs text-gray-500">연 총소득</p>
          <p className="mt-1 text-base font-semibold text-gray-800">
            {formatWon(result.annualGross)}
          </p>
        </div>
      </div>
    </div>
  );
}

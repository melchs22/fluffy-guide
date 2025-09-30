"use client"

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface ChartComponentProps {
  type: "line" | "bar"
  data: any[]
  title: string
}

export function ChartComponent({ type, data, title }: ChartComponentProps) {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-64 text-gray-500">No data available</div>
  }

  const formatData = (data: any[]) => {
    if (type === "line") {
      return data.map((item) => ({
        ...item,
        date: new Date(item.date).toLocaleDateString(),
      }))
    }
    return data
  }

  const formattedData = formatData(data)

  return (
    <div className="w-full h-96">
      <ResponsiveContainer width="100%" height="100%">
        {type === "line" ? (
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        ) : (
          <BarChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#3b82f6" />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

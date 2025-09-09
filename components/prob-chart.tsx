"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { formatClassName } from "@/lib/utils"
import type { Prediction } from "@/lib/types"

interface ProbChartProps {
  probabilities: Prediction["probabilities"]
}

export function ProbChart({ probabilities }: ProbChartProps) {
  const data = Object.entries(probabilities)
    .map(([className, probability]) => ({
      name: formatClassName(className),
      probability: probability * 100,
      fill: getClassColor(className),
    }))
    .sort((a, b) => b.probability - a.probability)

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="horizontal"
          margin={{
            top: 5,
            right: 30,
            left: 80,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
          <YAxis dataKey="name" type="category" width={75} />
          <Tooltip
            formatter={(value: number) => [`${value.toFixed(1)}%`, "Probability"]}
            labelStyle={{ color: "hsl(var(--foreground))" }}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
            }}
          />
          <Bar dataKey="probability" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function getClassColor(className: string): string {
  const colors = {
    healthy: "hsl(var(--chart-2))",
    inner_race_fault: "hsl(var(--chart-1))",
    outer_race_fault: "hsl(var(--chart-3))",
    ball_fault: "hsl(var(--chart-4))",
    cage_fault: "hsl(var(--chart-5))",
  }
  return colors[className as keyof typeof colors] || "hsl(var(--primary))"
}

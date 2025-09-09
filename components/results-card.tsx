"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { ProbChart } from "./prob-chart"
import { formatClassName, formatPercentage } from "@/lib/utils"
import { TrendingUp, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import type { Prediction } from "@/lib/types"

interface ResultsCardProps {
  prediction: Prediction
  modelName?: string
}

export function ResultsCard({ prediction, modelName }: ResultsCardProps) {
  const sortedProbabilities = Object.entries(prediction.probabilities)
    .map(([className, probability]) => ({
      className,
      displayName: formatClassName(className),
      probability,
    }))
    .sort((a, b) => b.probability - a.probability)

  const topProbability = prediction.probabilities[prediction.top_class as keyof typeof prediction.probabilities]
  const isHealthy = prediction.top_class === "healthy"
  const confidenceLevel = topProbability >= 0.8 ? "high" : topProbability >= 0.6 ? "medium" : "low"

  const getConfidenceIcon = () => {
    switch (confidenceLevel) {
      case "high":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "medium":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "low":
        return <XCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getConfidenceColor = () => {
    switch (confidenceLevel) {
      case "high":
        return "text-green-600 dark:text-green-400"
      case "medium":
        return "text-yellow-600 dark:text-yellow-400"
      case "low":
        return "text-red-600 dark:text-red-400"
    }
  }

  return (
    <Card className="transition-all duration-200 hover:shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            {modelName || prediction.model}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={isHealthy ? "secondary" : "destructive"} className="text-xs">
              {isHealthy ? "Healthy" : "Fault Detected"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Top prediction with enhanced styling */}
        <div className="text-center p-4 bg-muted/50 rounded-lg">
          <div
            className={`text-2xl font-bold mb-2 ${isHealthy ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
          >
            {formatClassName(prediction.top_class)}
          </div>
          <div className="flex items-center justify-center gap-2 text-sm">
            {getConfidenceIcon()}
            <span className={`font-medium ${getConfidenceColor()}`}>{formatPercentage(topProbability)} confidence</span>
            <Badge variant="outline" className="text-xs">
              {confidenceLevel} confidence
            </Badge>
          </div>

          <div className="mt-3">
            <Progress
              value={topProbability * 100}
              className="h-2"
              aria-label={`Confidence level: ${formatPercentage(topProbability)}`}
            />
          </div>
        </div>

        {/* Probability chart */}
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Class Probabilities
          </h4>
          <ProbChart probabilities={prediction.probabilities} />
        </div>

        {/* Enhanced probability table */}
        <div>
          <h4 className="text-sm font-medium mb-3">Detailed Results</h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fault Class</TableHead>
                <TableHead className="text-right">Probability</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedProbabilities.map(({ className, displayName, probability }, index) => (
                <TableRow key={className} className={index === 0 ? "bg-muted/30" : ""}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: getClassColor(className),
                        }}
                      />
                      {displayName}
                      {index === 0 && (
                        <Badge variant="secondary" className="text-xs ml-2">
                          Top
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono">{formatPercentage(probability)}</TableCell>
                  <TableCell className="text-right">
                    <Progress
                      value={probability * 100}
                      className="h-1 w-16 ml-auto"
                      aria-label={`${displayName}: ${formatPercentage(probability)}`}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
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

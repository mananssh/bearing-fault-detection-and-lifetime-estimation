"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Download, FileText, AlertCircle } from "lucide-react"
import { parseCSV } from "@/lib/utils"
import type { Features } from "@/lib/types"

interface BatchUploaderProps {
  onDataLoad: (data: Features[]) => void
  onDownloadResults?: (data: any[]) => void
  results?: any[]
  isLoading?: boolean
}

export function BatchUploader({ onDataLoad, onDownloadResults, results, isLoading = false }: BatchUploaderProps) {
  const [csvData, setCsvData] = useState<Features[]>([])
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setError(null)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const csvText = e.target?.result as string
        const parsedData = parseCSV(csvText)

        // Validate required columns
        const requiredColumns = ["accelerometer", "acoustic", "temperature_difference"]
        const hasAllColumns = requiredColumns.every((col) =>
          parsedData.length > 0
            ? Object.keys(parsedData[0]).some((key) => key.toLowerCase().includes(col.toLowerCase()))
            : false,
        )

        if (!hasAllColumns) {
          throw new Error(`CSV must contain columns: ${requiredColumns.join(", ")}`)
        }

        // Convert to Features format
        const features: Features[] = parsedData.map((row, index) => {
          const accelerometer = Number.parseFloat(row.accelerometer || row.Accelerometer || "0")
          const acoustic = Number.parseFloat(row.acoustic || row.Acoustic || "0")
          const temperature_difference = Number.parseFloat(
            row.temperature_difference || row["Temperature Difference"] || row.temperature || "0",
          )

          if (isNaN(accelerometer) || isNaN(acoustic) || isNaN(temperature_difference)) {
            throw new Error(`Invalid numeric data in row ${index + 1}`)
          }

          return { accelerometer, acoustic, temperature_difference }
        })

        setCsvData(features)
        onDataLoad(features)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to parse CSV file")
        setCsvData([])
      }
    }

    reader.readAsText(file)
  }

  const handleDownloadSample = () => {
    const sampleData = `accelerometer,acoustic,temperature_difference
-7.65,0.031,1.31
-5.23,0.045,2.15
-8.91,0.028,0.87
-6.34,0.052,1.94
-7.12,0.039,1.56`

    const blob = new Blob([sampleData], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "sample_bearing_data.csv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadResults = () => {
    if (!results || !onDownloadResults) return
    onDownloadResults(results)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Batch Processing</CardTitle>
        <CardDescription>Upload a CSV file with multiple sensor readings for batch prediction</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div>
            <Label htmlFor="csv-upload">Upload CSV File</Label>
            <div className="flex gap-2 mt-2">
              <Input
                id="csv-upload"
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                ref={fileInputRef}
                className="flex-1"
              />
              <Button onClick={handleDownloadSample} variant="outline" size="icon">
                <Download className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Required columns: accelerometer, acoustic, temperature_difference
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {fileName && !error && (
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="text-sm">{fileName}</span>
              <Badge variant="secondary">{csvData.length} rows</Badge>
            </div>
          )}

          {csvData.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Data Preview (first 5 rows)</h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Row</TableHead>
                    <TableHead>Accelerometer</TableHead>
                    <TableHead>Acoustic</TableHead>
                    <TableHead>Temperature Diff</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvData.slice(0, 5).map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-mono">{row.accelerometer}</TableCell>
                      <TableCell className="font-mono">{row.acoustic}</TableCell>
                      <TableCell className="font-mono">{row.temperature_difference}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {csvData.length > 5 && (
                <p className="text-xs text-muted-foreground mt-2">... and {csvData.length - 5} more rows</p>
              )}
            </div>
          )}

          {results && results.length > 0 && (
            <div className="flex justify-end">
              <Button onClick={handleDownloadResults} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download Results
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

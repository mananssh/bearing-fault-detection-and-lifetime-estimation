"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, AlertCircle, Brain, Download } from "lucide-react"
import { FeatureForm } from "@/components/feature-form"
import { ModelPicker } from "@/components/model-picker"
import { ResultsCard } from "@/components/results-card"
import { BatchUploader } from "@/components/batch-uploader"
import { useToast } from "@/hooks/use-toast"
import { formatClassName } from "@/lib/utils"
import type { Features, Prediction, PredictionResponse, BatchResponse, BatchRow } from "@/lib/types"

export default function BearingFaultClassifier() {
  const [selectedModels, setSelectedModels] = useState<string[]>([])
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [batchData, setBatchData] = useState<Features[]>([])
  const [batchResults, setBatchResults] = useState<BatchRow[]>([])
  const [isBatchLoading, setIsBatchLoading] = useState(false)
  const [batchError, setBatchError] = useState<string | null>(null)
  const { toast } = useToast()

  const handlePredict = async (features: Features) => {
    if (selectedModels.length === 0) {
      toast({
        title: "No models selected",
        description: "Please select at least one model to make predictions.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setError(null)
    setPredictions([])

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          features,
          models: selectedModels,
        }),
      })

      if (!response.ok) {
        throw new Error(`Prediction failed: ${response.statusText}`)
      }

      const data: PredictionResponse = await response.json()
      setPredictions(data.predictions)

      toast({
        title: "Prediction complete",
        description: `Successfully predicted using ${data.predictions.length} model(s).`,
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to make prediction"
      setError(errorMessage)
      toast({
        title: "Prediction failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBatchPredict = async () => {
    if (selectedModels.length === 0) {
      toast({
        title: "No models selected",
        description: "Please select at least one model to make predictions.",
        variant: "destructive",
      })
      return
    }

    if (batchData.length === 0) {
      toast({
        title: "No data loaded",
        description: "Please upload a CSV file with sensor data first.",
        variant: "destructive",
      })
      return
    }

    setIsBatchLoading(true)
    setBatchError(null)
    setBatchResults([])

    try {
      const response = await fetch("/api/predict-batch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rows: batchData,
          models: selectedModels,
        }),
      })

      if (!response.ok) {
        throw new Error(`Batch prediction failed: ${response.statusText}`)
      }

      const data: BatchResponse = await response.json()
      setBatchResults(data.rows)

      toast({
        title: "Batch prediction complete",
        description: `Successfully processed ${data.rows.length} rows with ${selectedModels.length} model(s).`,
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to make batch prediction"
      setBatchError(errorMessage)
      toast({
        title: "Batch prediction failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsBatchLoading(false)
    }
  }

  const handleDownloadResults = () => {
    if (batchResults.length === 0) return

    // Create CSV header
    const headers = ["Row", ...selectedModels.map((model) => getModelName(model))]

    // Create CSV rows
    const csvRows = batchResults.map((result) => {
      const row = [result.index + 1] // Row number (1-indexed)
      selectedModels.forEach((modelId) => {
        const prediction = result.predictions.find((p) => p.model === modelId)
        row.push(prediction ? formatClassName(prediction.top_class) : "N/A")
      })
      return row.join(",")
    })

    // Combine header and rows
    const csvContent = [headers.join(","), ...csvRows].join("\n")

    // Download CSV
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bearing_fault_predictions_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Results downloaded",
      description: "Batch prediction results have been saved as CSV.",
    })
  }

  const getModelName = (modelId: string): string => {
    // TODO: Get actual model names from the models API response
    const modelNames: Record<string, string> = {
      mlp_v1: "MLP v1",
      rf_v1: "Random Forest v1",
      svm_v1: "SVM v1",
      xgb_v1: "XGBoost v1",
    }
    return modelNames[modelId] || modelId
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Bearing Fault Classifier</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Advanced machine learning system for detecting and classifying bearing faults using sensor data from
            accelerometer, acoustic, and temperature measurements.
          </p>
        </div>

        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="single">Single Input</TabsTrigger>
            <TabsTrigger value="batch">Batch CSV</TabsTrigger>
          </TabsList>

          <TabsContent value="single" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Input Section */}
              <div className="space-y-6">
                <FeatureForm onSubmit={handlePredict} isLoading={isLoading} />
                <ModelPicker selectedModels={selectedModels} onSelectionChange={setSelectedModels} />
              </div>

              {/* Results Section */}
              <div className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {isLoading && (
                  <div className="flex items-center justify-center py-12 border-2 border-dashed border-muted rounded-lg">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                      <p className="text-muted-foreground">Running predictions...</p>
                    </div>
                  </div>
                )}

                {predictions.length > 0 && !isLoading && (
                  <div className="space-y-4" role="region" aria-live="polite" aria-label="Prediction results">
                    <h2 className="text-xl font-semibold">Prediction Results</h2>
                    {predictions.map((prediction) => (
                      <ResultsCard
                        key={prediction.model}
                        prediction={prediction}
                        modelName={getModelName(prediction.model)}
                      />
                    ))}
                  </div>
                )}

                {predictions.length === 0 && !isLoading && !error && (
                  <div className="flex items-center justify-center py-12 border-2 border-dashed border-muted rounded-lg">
                    <div className="text-center">
                      <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Enter sensor data and select models to see predictions</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="batch" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold mb-2">Batch Processing</h2>
              <p className="text-muted-foreground">
                Upload a CSV file with multiple sensor readings for batch fault classification
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <BatchUploader
                  onDataLoad={(data) => {
                    setBatchData(data)
                    setBatchResults([]) // Clear previous results
                    setBatchError(null)
                    toast({
                      title: "CSV loaded",
                      description: `Successfully loaded ${data.length} rows of sensor data.`,
                    })
                  }}
                  results={batchResults}
                  onDownloadResults={handleDownloadResults}
                />
                <ModelPicker selectedModels={selectedModels} onSelectionChange={setSelectedModels} />

                {batchData.length > 0 && (
                  <Button
                    onClick={handleBatchPredict}
                    disabled={isBatchLoading || selectedModels.length === 0}
                    className="w-full"
                    size="lg"
                  >
                    {isBatchLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing {batchData.length} rows...
                      </>
                    ) : (
                      `Predict All (${batchData.length} rows)`
                    )}
                  </Button>
                )}
              </div>

              <div className="space-y-6">
                {batchError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{batchError}</AlertDescription>
                  </Alert>
                )}

                {isBatchLoading && (
                  <div className="flex items-center justify-center py-12 border-2 border-dashed border-muted rounded-lg">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                      <p className="text-muted-foreground">Processing batch predictions...</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {batchData.length} rows × {selectedModels.length} models
                      </p>
                    </div>
                  </div>
                )}

                {batchResults.length > 0 && !isBatchLoading && (
                  <div className="space-y-4" role="region" aria-live="polite" aria-label="Batch prediction results">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Batch Results</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{batchResults.length} rows processed</Badge>
                        <Button onClick={handleDownloadResults} variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download CSV
                        </Button>
                      </div>
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-16">Row</TableHead>
                            {selectedModels.map((modelId) => (
                              <TableHead key={modelId}>{getModelName(modelId)}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {batchResults.slice(0, 50).map((result) => (
                            <TableRow key={result.index}>
                              <TableCell className="font-medium">{result.index + 1}</TableCell>
                              {selectedModels.map((modelId) => {
                                const prediction = result.predictions.find((p) => p.model === modelId)
                                return (
                                  <TableCell key={modelId}>
                                    {prediction ? (
                                      <Badge
                                        variant={prediction.top_class === "healthy" ? "secondary" : "destructive"}
                                        className="text-xs"
                                      >
                                        {formatClassName(prediction.top_class)}
                                      </Badge>
                                    ) : (
                                      <span className="text-muted-foreground">N/A</span>
                                    )}
                                  </TableCell>
                                )
                              })}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {batchResults.length > 50 && (
                      <p className="text-xs text-muted-foreground text-center">
                        Showing first 50 results. Download CSV for complete results.
                      </p>
                    )}
                  </div>
                )}

                {batchResults.length === 0 && !isBatchLoading && !batchError && (
                  <div className="flex items-center justify-center py-12 border-2 border-dashed border-muted rounded-lg">
                    <div className="text-center">
                      <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">
                        {batchData.length > 0
                          ? "Click 'Predict All' to process your uploaded data"
                          : "Upload CSV data and select models to see batch predictions"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

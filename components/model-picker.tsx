"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, RefreshCw } from "lucide-react"
import type { ModelInfo } from "@/lib/types"

interface ModelPickerProps {
  selectedModels: string[]
  onSelectionChange: (models: string[]) => void
}

export function ModelPicker({ selectedModels, onSelectionChange }: ModelPickerProps) {
  const [models, setModels] = useState<ModelInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchModels = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch("/api/models")
      if (!response.ok) throw new Error("Failed to fetch models")
      const data = await response.json()
      setModels(data.models)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load models")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchModels()
  }, [])

  const handleModelToggle = (modelId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedModels, modelId])
    } else {
      onSelectionChange(selectedModels.filter((id) => id !== modelId))
    }
  }

  const handleSelectAll = () => {
    onSelectionChange(models.map((m) => m.id))
  }

  const handleSelectNone = () => {
    onSelectionChange([])
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select Models</CardTitle>
          <CardDescription>Choose which ML models to use for prediction</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading models...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select Models</CardTitle>
          <CardDescription>Choose which ML models to use for prediction</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchModels} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Models</CardTitle>
        <CardDescription>
          Choose which ML models to use for prediction ({selectedModels.length} selected)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button onClick={handleSelectAll} variant="outline" size="sm">
              Select All
            </Button>
            <Button onClick={handleSelectNone} variant="outline" size="sm">
              Select None
            </Button>
          </div>

          <div className="space-y-3">
            {models.map((model) => (
              <div key={model.id} className="flex items-center space-x-3">
                <Checkbox
                  id={model.id}
                  checked={selectedModels.includes(model.id)}
                  onCheckedChange={(checked) => handleModelToggle(model.id, !!checked)}
                />
                <label
                  htmlFor={model.id}
                  className="flex-1 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {model.name}
                </label>
                {selectedModels.includes(model.id) && (
                  <Badge variant="secondary" className="text-xs">
                    Selected
                  </Badge>
                )}
              </div>
            ))}
          </div>

          {selectedModels.length === 0 && (
            <p className="text-sm text-muted-foreground">Please select at least one model to make predictions.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

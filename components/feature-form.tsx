"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { HelpCircle, RotateCcw } from "lucide-react"
import type { Features } from "@/lib/types"

interface FeatureFormProps {
  onSubmit: (features: Features) => void
  isLoading?: boolean
}

export function FeatureForm({ onSubmit, isLoading = false }: FeatureFormProps) {
  const [features, setFeatures] = useState<Features>({
    accelerometer: 0,
    acoustic: 0,
    temperature_difference: 0,
  })

  const [errors, setErrors] = useState<Partial<Record<keyof Features, string>>>({})

  const handleInputChange = (field: keyof Features, value: string) => {
    const numValue = Number.parseFloat(value)
    setFeatures((prev) => ({ ...prev, [field]: isNaN(numValue) ? 0 : numValue }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof Features, string>> = {}

    Object.entries(features).forEach(([key, value]) => {
      if (isNaN(value) || value === null) {
        newErrors[key as keyof Features] = "Please enter a valid number"
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(features)
    }
  }

  const handleReset = () => {
    setFeatures({
      accelerometer: 0,
      acoustic: 0,
      temperature_difference: 0,
    })
    setErrors({})
  }

  const handleSampleData = () => {
    setFeatures({
      accelerometer: -7.65,
      acoustic: 0.031,
      temperature_difference: 1.31,
    })
    setErrors({})
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sensor Measurements</CardTitle>
        <CardDescription>Enter the three sensor readings to classify bearing condition</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TooltipProvider>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="accelerometer">Accelerometer</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Vibration measurement in m/s²</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="accelerometer"
                  type="number"
                  step="any"
                  placeholder="e.g., -7.65"
                  value={features.accelerometer}
                  onChange={(e) => handleInputChange("accelerometer", e.target.value)}
                  className={errors.accelerometer ? "border-destructive" : ""}
                />
                {errors.accelerometer && <p className="text-sm text-destructive">{errors.accelerometer}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="acoustic">Acoustic</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Sound level measurement in dB</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="acoustic"
                  type="number"
                  step="any"
                  placeholder="e.g., 0.031"
                  value={features.acoustic}
                  onChange={(e) => handleInputChange("acoustic", e.target.value)}
                  className={errors.acoustic ? "border-destructive" : ""}
                />
                {errors.acoustic && <p className="text-sm text-destructive">{errors.acoustic}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="temperature_difference">Temperature Difference</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Temperature differential in °C</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="temperature_difference"
                  type="number"
                  step="any"
                  placeholder="e.g., 1.31"
                  value={features.temperature_difference}
                  onChange={(e) => handleInputChange("temperature_difference", e.target.value)}
                  className={errors.temperature_difference ? "border-destructive" : ""}
                />
                {errors.temperature_difference && (
                  <p className="text-sm text-destructive">{errors.temperature_difference}</p>
                )}
              </div>
            </div>
          </TooltipProvider>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Predicting..." : "Predict"}
            </Button>
            <Button type="button" variant="outline" onClick={handleSampleData}>
              Sample Data
            </Button>
            <Button type="button" variant="outline" size="icon" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

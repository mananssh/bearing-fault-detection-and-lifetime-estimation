export interface ModelInfo {
  id: string
  name: string
}

export interface Features {
  accelerometer: number
  acoustic: number
  temperature_difference: number
}

export interface Prediction {
  model: string
  top_class: string
  probabilities: {
    healthy: number
    inner_race_fault: number
    outer_race_fault: number
    ball_fault: number
    cage_fault: number
  }
}

export interface PredictionResponse {
  predictions: Prediction[]
}

export interface BatchRow {
  index: number
  predictions: Array<{
    model: string
    top_class: string
  }>
}

export interface BatchResponse {
  rows: BatchRow[]
}

export const FAULT_CLASSES = ["healthy", "inner_race_fault", "outer_race_fault", "ball_fault", "cage_fault"] as const

export type FaultClass = (typeof FAULT_CLASSES)[number]

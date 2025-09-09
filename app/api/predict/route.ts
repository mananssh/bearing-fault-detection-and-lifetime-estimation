import { type NextRequest, NextResponse } from "next/server"

interface PredictRequest {
  features: {
    accelerometer: number
    acoustic: number
    temperature_difference: number
  }
  models: string[]
}

export async function POST(request: NextRequest) {
  try {
    const body: PredictRequest = await request.json()

    // TODO: Replace with actual ML model predictions
    // This is mock data for development
    const mockPredictions = body.models.map((modelId) => ({
      model: modelId,
      top_class: "inner_race_fault",
      probabilities: {
        healthy: Math.random() * 0.1,
        inner_race_fault: 0.7 + Math.random() * 0.25,
        outer_race_fault: Math.random() * 0.15,
        ball_fault: Math.random() * 0.1,
        cage_fault: Math.random() * 0.1,
      },
    }))

    // Normalize probabilities to sum to 1
    mockPredictions.forEach((prediction) => {
      const total = Object.values(prediction.probabilities).reduce((sum, prob) => sum + prob, 0)
      Object.keys(prediction.probabilities).forEach((key) => {
        prediction.probabilities[key as keyof typeof prediction.probabilities] /= total
      })

      // Find the actual top class
      const topClass = Object.entries(prediction.probabilities).reduce(
        (max, [className, prob]) => (prob > max.prob ? { class: className, prob } : max),
        { class: "healthy", prob: 0 },
      )
      prediction.top_class = topClass.class
    })

    return NextResponse.json({ predictions: mockPredictions })
  } catch (error) {
    return NextResponse.json({ error: "Invalid request format" }, { status: 400 })
  }
}

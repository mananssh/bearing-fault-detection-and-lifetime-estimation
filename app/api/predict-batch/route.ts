import { type NextRequest, NextResponse } from "next/server"

interface BatchPredictRequest {
  rows: Array<{
    accelerometer: number
    acoustic: number
    temperature_difference: number
  }>
  models: string[]
}

export async function POST(request: NextRequest) {
  try {
    const body: BatchPredictRequest = await request.json()

    // TODO: Replace with actual batch ML model predictions
    // This is mock data for development
    const mockResults = body.rows.map((row, index) => ({
      index,
      predictions: body.models.map((modelId) => {
        const classes = ["healthy", "inner_race_fault", "outer_race_fault", "ball_fault", "cage_fault"]
        const randomClass = classes[Math.floor(Math.random() * classes.length)]

        return {
          model: modelId,
          top_class: randomClass,
        }
      }),
    }))

    return NextResponse.json({ rows: mockResults })
  } catch (error) {
    return NextResponse.json({ error: "Invalid request format" }, { status: 400 })
  }
}

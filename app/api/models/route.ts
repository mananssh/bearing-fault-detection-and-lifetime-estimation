import { NextResponse } from "next/server"

export async function GET() {
  // TODO: Replace with actual model fetching from your ML service
  const models = {
    models: [
      { id: "mlp_v1", name: "MLP v1" },
      { id: "rf_v1", name: "Random Forest v1" },
      { id: "svm_v1", name: "SVM v1" },
      { id: "xgb_v1", name: "XGBoost v1" },
    ],
  }

  return NextResponse.json(models)
}

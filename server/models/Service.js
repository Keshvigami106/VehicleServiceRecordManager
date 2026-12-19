import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  customerName: {
    type: String, required: [true, "Customer name is required"], trim: true
  },
  vehicleNumber: {
    type: String, required: [true, "Vehicle number is required"], trim: true, uppercase: true
  },
  vehicleModel: {
    type: String, required: [true, "Vehicle model is required"], trim: true
  },
  serviceDate: {
    type: Date, required: [true, "Service date is required"]
  },
  serviceType: {
    type: String, required: [true, "Service type is required"], trim: true
  },
  serviceStatus: {
    type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending"
  }
}, { timestamps: true });

export default mongoose.model("Service", serviceSchema);

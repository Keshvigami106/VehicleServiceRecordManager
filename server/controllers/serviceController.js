import mongoose from "mongoose";
import Service from "../models/Service.js";

const fields = ["customerName", "vehicleNumber", "vehicleModel", "serviceDate", "serviceType"];

function validateRequired(body) {
  return fields.filter((field) => !String(body[field] ?? "").trim());
}

export async function createService(req, res) {
  try {
    const missing = validateRequired(req.body);
    if (missing.length) return res.status(400).json({ message: "Please fill all required fields.", missing });
    const service = await Service.create(req.body);
    res.status(201).json({ message: "Service record added successfully.", data: service });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function getServices(_req, res) {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({ count: services.length, data: services });
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve service records.", error: error.message });
  }
}

export async function getServiceById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid service record ID." });
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service record not found." });
    res.json({ data: service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateService(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid service record ID." });
    const allowed = ["customerName", "vehicleNumber", "vehicleModel", "serviceDate", "serviceType", "serviceStatus"];
    const update = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const service = await Service.findByIdAndUpdate(req.params.id, update, {
      new: true, runValidators: true
    });
    if (!service) return res.status(404).json({ message: "Service record not found." });
    res.json({ message: "Service record updated successfully.", data: service });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteService(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid service record ID." });
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: "Service record not found." });
    res.json({ message: "Service record deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

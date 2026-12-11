import prisma from "./prisma";

export async function seedDatabase() {
  // Check if farm already exists
  const existingFarm = await prisma.farm.findFirst({
    where: { name: "Meadowbrook Farm" },
  });

  if (existingFarm) {
    return existingFarm;
  }

  // Create Farm
  const farm = await prisma.farm.create({
    data: {
      name: "Meadowbrook Farm",
      location: "Central Valley, California",
      country: "United States",
      state: "California",
      latitude: 37.7749,
      longitude: -122.4194,
      timezone: "America/Los_Angeles",
    },
  });

  // Create Default Integration Configs
  const defaultConfigs = [
    { key: "connection_mode", value: "demo" },
    { key: "rpi_base_url", value: "http://192.168.1.100:8000" },
    { key: "rpi_device_id", value: "krishi-rover-01" },
    { key: "rpi_api_key", value: "" },
    { key: "mqtt_broker_url", value: "mqtt://localhost" },
    { key: "mqtt_port", value: "1883" },
    { key: "mqtt_topic_prefix", value: "krishidrishti" },
  ];

  for (const cfg of defaultConfigs) {
    await prisma.integrationConfig.upsert({
      where: { key: cfg.key },
      update: {},
      create: cfg,
    });
  }

  // Create Rover Device
  const device = await prisma.device.create({
    data: {
      farmId: farm.id,
      deviceExternalId: "krishi-rover-01",
      name: "Krishi Rover Alpha",
      type: "rover",
      connectionMode: "lan",
      apiBaseUrl: "http://192.168.1.100:8000",
      mqttTopicPrefix: "krishidrishti",
      status: "offline",
      batteryLevel: 82.0,
      firmwareVersion: "v1.2.4",
      lastLatitude: 37.7749,
      lastLongitude: -122.4194,
    },
  });

  // Create Fields
  const northOrchard = await prisma.field.create({
    data: {
      farmId: farm.id,
      name: "North Orchard",
      crop: "Tomatoes · Flowering",
      growthStage: "Flowering",
      areaAcres: 4.2,
      soilType: "Loamy",
      irrigationType: "Drip",
      latitude: 37.7749,
      longitude: -122.4194,
      status: "healthy",
      boundaryGeoJSON: JSON.stringify({
        type: "Polygon",
        coordinates: [
          [
            [-122.4201, 37.7755],
            [-122.4185, 37.7753],
            [-122.4182, 37.7742],
            [-122.4198, 37.7741],
            [-122.4201, 37.7755],
          ],
        ],
      }),
    },
  });

  const eastMeadow = await prisma.field.create({
    data: {
      farmId: farm.id,
      name: "East Meadow",
      crop: "Wheat · Vegetative",
      growthStage: "Vegetative",
      areaAcres: 6.8,
      soilType: "Clay Loam",
      irrigationType: "Sprinkler",
      latitude: 37.7735,
      longitude: -122.4168,
      status: "needs_attention",
      boundaryGeoJSON: JSON.stringify({
        type: "Polygon",
        coordinates: [
          [
            [-122.4175, 37.7745],
            [-122.4155, 37.7742],
            [-122.4158, 37.7728],
            [-122.4178, 37.773],
            [-122.4175, 37.7745],
          ],
        ],
      }),
    },
  });

  const riverBend = await prisma.field.create({
    data: {
      farmId: farm.id,
      name: "River Bend",
      crop: "Maize · Early growth",
      growthStage: "Early growth",
      areaAcres: 3.5,
      soilType: "Alluvial Silt",
      irrigationType: "Furrow",
      latitude: 37.7762,
      longitude: -122.4215,
      status: "healthy",
    },
  });

  // Create Sampling Points for North Orchard
  const sp1 = await prisma.samplingPoint.create({
    data: {
      fieldId: northOrchard.id,
      label: "NO-SP1 (North Crest)",
      latitude: 37.7753,
      longitude: -122.4192,
      description: "Upper terrace soil monitoring station",
    },
  });

  const sp2 = await prisma.samplingPoint.create({
    data: {
      fieldId: northOrchard.id,
      label: "NO-SP2 (Central Row)",
      latitude: 37.7749,
      longitude: -122.4194,
      description: "Center drip zone reference point",
    },
  });

  // Create Sampling Point for East Meadow
  const spEast = await prisma.samplingPoint.create({
    data: {
      fieldId: eastMeadow.id,
      label: "EM-SP1 (South Edge)",
      latitude: 37.7732,
      longitude: -122.4165,
      description: "Low moisture sensor station",
    },
  });

  // Seed NPK Readings
  await prisma.npkReading.create({
    data: {
      fieldId: northOrchard.id,
      samplingPointId: sp2.id,
      deviceId: device.id,
      source: "sensor",
      nitrogen: 42.0,
      phosphorus: 28.5,
      potassium: 186.0,
      ph: 6.4,
      soilMoisture: 58.0,
      soilTemperature: 21.2,
      predictedNitrogen: 44.0,
      predictedPhosphorus: 30.0,
      predictedPotassium: 190.0,
      fertilizerNeeded: false,
      fertilizerType: "None",
      fertilizerAmountKg: 0,
      predictionConfidence: 0.94,
      predictionModelVersion: "kd-soil-v1",
      isDemo: true,
    },
  });

  await prisma.npkReading.create({
    data: {
      fieldId: eastMeadow.id,
      samplingPointId: spEast.id,
      deviceId: device.id,
      source: "sensor",
      nitrogen: 28.0,
      phosphorus: 18.0,
      potassium: 138.0,
      ph: 6.1,
      soilMoisture: 32.0,
      soilTemperature: 23.5,
      predictedNitrogen: 27.0,
      predictedPhosphorus: 17.5,
      predictedPotassium: 135.0,
      fertilizerNeeded: true,
      fertilizerType: "Urea",
      fertilizerAmountKg: 18.0,
      predictionConfidence: 0.89,
      predictionModelVersion: "kd-soil-v1",
      isDemo: true,
    },
  });

  // Seed Irrigation Readings
  await prisma.irrigationReading.create({
    data: {
      fieldId: northOrchard.id,
      samplingPointId: sp2.id,
      deviceId: device.id,
      soilMoisture: 68.0,
      temperature: 23.0,
      humidity: 58.0,
      irrigationNeeded: false,
      predictedIrrigationNeeded: false,
      predictedOptimalMoisture: 65.0,
      predictionConfidence: 0.95,
      recommendation: "Soil moisture is in the optimal range for flowering tomatoes.",
      isDemo: true,
    },
  });

  await prisma.irrigationReading.create({
    data: {
      fieldId: eastMeadow.id,
      samplingPointId: spEast.id,
      deviceId: device.id,
      soilMoisture: 32.0,
      temperature: 28.0,
      humidity: 46.0,
      irrigationNeeded: true,
      predictedIrrigationNeeded: true,
      predictedOptimalMoisture: 50.0,
      predictionConfidence: 0.91,
      recommendation: "Soil moisture is below threshold for wheat. Short 45 min irrigation cycle recommended.",
      isDemo: true,
    },
  });

  // Seed Disease Detections
  await prisma.diseaseDetection.create({
    data: {
      fieldId: northOrchard.id,
      samplingPointId: sp1.id,
      deviceId: device.id,
      source: "demo",
      imagePath: "/images/demo-early-blight.jpg",
      diseaseName: "Early Blight",
      diseaseClass: "fungal",
      confidence: 87.0,
      severity: "moderate",
      affectedArea: 12.0,
      treatmentRecommendation: "Remove affected leaves, avoid overhead watering, and consult local extension expert before spraying.",
      predictionModelVersion: "kd-leaf-v1",
      latitude: 37.7753,
      longitude: -122.4192,
      isDemo: true,
    },
  });

  // Seed Alerts
  await prisma.alert.create({
    data: {
      farmId: farm.id,
      fieldId: eastMeadow.id,
      deviceId: device.id,
      type: "irrigation",
      severity: "warning",
      title: "East Meadow Soil Moisture Low (32%)",
      message: "Soil moisture at East Meadow is currently 32%, below the recommended 40% threshold for wheat.",
      isDemo: true,
    },
  });

  return farm;
}

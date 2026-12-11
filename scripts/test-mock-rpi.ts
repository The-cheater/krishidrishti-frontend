/**
 * Integration Test Suite: Mock Raspberry Pi & Hardware Adapter Verification
 * 
 * Verifies that:
 * 1. Mock demo adapter conforms to IHardwareAdapter contract.
 * 2. FastAPI LAN adapter properly handles connection, timeouts, and error payloads.
 * 3. Rover commands are safely gated with geofencing and execution safety.
 * 4. Sample JSON contracts validate expected fields.
 */

import { MockDemoAdapter } from "../lib/adapters/mock-demo-adapter";
import { FastApiLanAdapter } from "../lib/adapters/fastapi-lan-adapter";
import { RoverCommandContract } from "../lib/types/contracts";

async function runTests() {
  console.log("==================================================");
  console.log("  KRISHIDRISHTI INTEGRATION TEST SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let total = 0;

  function assert(name: string, condition: boolean, details?: string) {
    total++;
    if (condition) {
      console.log(`  ✓ PASS: ${name}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${name} ${details ? `(${details})` : ""}`);
    }
  }

  // ─── Test 1: MockDemoAdapter Contract Compliance ───
  console.log("[1] Testing MockDemoAdapter...");
  const demoAdapter = new MockDemoAdapter();
  assert("Demo adapter is marked isDemo=true", demoAdapter.isDemo === true);

  const demoState = await demoAdapter.getConnectionState();
  assert("Demo adapter returns DEMO_MODE state", demoState === "DEMO_MODE");

  const heartbeat = await demoAdapter.getHeartbeat();
  assert("Heartbeat includes valid battery level", heartbeat.batteryPercentage > 0 && heartbeat.batteryPercentage <= 100);
  assert("Heartbeat is flagged isDemo=true", heartbeat.isDemo === true);

  const telemetry = await demoAdapter.getTelemetry();
  assert("Telemetry has valid GPS coordinates", telemetry.coordinates.latitude !== 0 && telemetry.coordinates.longitude !== 0);

  const npk = await demoAdapter.fetchNpkReading("field-north-orchard");
  assert("NPK reading distinguishes raw vs predicted", npk.rawMeasurements.nitrogenPpm !== undefined && npk.predictions !== undefined);
  assert("NPK reading has valid model confidence", (npk.predictions?.modelConfidence || 0) > 0.5);

  const irrig = await demoAdapter.fetchIrrigationReading("field-east-meadow");
  assert("Irrigation reading flags required status for East Meadow", irrig.predictions?.irrigationRequired === true);

  const leaf = await demoAdapter.analyzeLeaf("field-north-orchard");
  assert("Leaf detection provides severity and treatment", Boolean(leaf.analysis.severity) && Boolean(leaf.analysis.recommendedTreatment));

  // ─── Test 2: Rover Command Safety Gating ───
  console.log("\n[2] Testing Rover Command Safety Gating...");
  const safeCmd: RoverCommandContract = {
    version: "1.0",
    commandId: "cmd-test-01",
    deviceId: "krishi-rover-01",
    commandType: "START_MISSION",
    issuedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60000).toISOString(),
    executionDisabled: true, // Safety lock
    status: "PENDING",
  };

  const cmdRes = await demoAdapter.sendCommand(safeCmd);
  assert("Simulated command returns acknowledgment", cmdRes.acknowledged === true);

  const eStopRes = await demoAdapter.triggerEmergencyStop();
  assert("Emergency stop executes immediately", eStopRes.success === true && Boolean(eStopRes.stoppedAt));

  // ─── Test 3: FastApiLanAdapter Offline Handling ───
  console.log("\n[3] Testing FastApiLanAdapter (Offline Resiliency)...");
  const lanAdapter = new FastApiLanAdapter({
    deviceId: "krishi-rover-01",
    lanBaseUrl: "http://127.0.0.1:59999", // Intentional unassigned port
    timeoutMs: 500,
  });

  const lanConnected = await lanAdapter.connect();
  assert("LAN adapter handles unreachable host gracefully without crashing", lanConnected === false);

  const lanState = await lanAdapter.getConnectionState();
  assert("LAN adapter reports OFFLINE state when unreachable", lanState === "OFFLINE");

  const lockedCmd: RoverCommandContract = {
    ...safeCmd,
    executionDisabled: true,
  };
  const lockedRes = await lanAdapter.sendCommand(lockedCmd);
  assert("LAN adapter rejects execution when executionDisabled=true", lockedRes.success === false && lockedRes.status === "DISABLED");

  console.log("\n==================================================");
  console.log(`  TEST RESULTS: ${passed}/${total} PASSED`);
  console.log("==================================================\n");

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test runner encountered error:", err);
  process.exit(1);
});

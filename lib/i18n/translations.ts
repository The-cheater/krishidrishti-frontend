export type Locale = "en" | "ml" | "hi";

export interface Translations {
  appName: string;
  tagline: string;
  farmWorkspace: string;
  demoBanner: string;
  demoBadge: string;
  notConnected: string;
  connected: string;
  offline: string;
  syncing: string;
  errorState: string;
  
  // Nav
  navOverview: string;
  navFields: string;
  navRover: string;
  navCropHealth: string;
  navReports: string;
  navSettings: string;

  // Overview
  goodMorning: string;
  welcomeSubtitle: string;
  exportReport: string;
  addField: string;
  heroHeading: string;
  heroStory: string;
  totalFarmArea: string;
  soilMoisture: string;
  cropHealthScore: string;
  needsAttention: string;
  fieldConditions: string;
  farmMap: string;
  yourFields: string;
  farmAdvice: string;
  exploreMap: string;
  allFields: string;
  moistureHealthy: string;
  topUpNitrogen: string;
  giveWater: string;

  // Fields
  fieldsTitle: string;
  fieldsSubtitle: string;
  registerField: string;
  editBoundaries: string;
  soilSnapshot: string;
  viewHistory: string;
  nutrient: string;
  level: string;
  idealRange: string;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  fieldName: string;
  crop: string;
  growingArea: string;
  cancel: string;
  saveField: string;

  // Rover
  roverTitle: string;
  roverSubtitle: string;
  hardwareOffline: string;
  roverTelemetry: string;
  batteryLevel: string;
  connection: string;
  currentField: string;
  missionStatus: string;
  missionControls: string;
  autonomous: string;
  manual: string;
  destinationField: string;
  startMission: string;
  pauseMission: string;
  resumeMission: string;
  stopMission: string;
  addWaypoint: string;
  emergencyStop: string;
  geofenceActive: string;
  recentActivity: string;
  confirmEmergencyStop: string;
  confirmStartMission: string;
  roverEyebrow: string;
  roverCheckingConnection: string;
  roverSafetyNotice: string;
  roverCompanionTitle: string;
  roverDemoSubtitle: string;
  roverLiveSubtitle: string;
  roverDemoTag: string;
  roverLiveTag: string;
  roverDemoLockedBadge: string;
  roverBatteryRemaining: string;
  roverWifiLabel: string;
  roverDemoBridgeLabel: string;
  roverStatusPaused: string;
  roverStatusPatrol: string;
  roverStatusReady: string;
  roverControlsSubtitle: string;
  roverMoveForward: string;
  roverMoveLeft: string;
  roverMoveReverse: string;
  roverMoveRight: string;
  roverGeofenceVerified: string;
  roverFooterNote: string;
  roverConfirmEmergencyBody: string;
  roverConfirmStartBody: string;
  roverConfirmCheck: string;
  roverExecuteStop: string;
  roverStartPatrol: string;
  roverNotifyEmergency: string;
  roverNotifyCommandError: string;
  roverRemoteTitle: string;
  roverRemoteSubtitle: string;
  roverServoTitle: string;
  roverServoCamera: string;
  roverServoSensor: string;
  roverServoUp: string;
  roverServoCenter: string;
  roverServoDown: string;
  cropRoverSubtitle: string;
  cropNoDetections: string;
  cropSeverity: string;
  cropConfidence: string;
  cropTreatment: string;

  // Crop Health
  cropHealthTitle: string;
  cropHealthSubtitle: string;
  checkLeaf: string;
  dropPhoto: string;
  checkThisLeaf: string;
  chooseAnother: string;
  photoPrivacyNotice: string;
  illustrativeResult: string;
  howToTakePhoto: string;
  goodLight: string;
  inFocus: string;
  oneLeaf: string;
  askExpert: string;

  // Reports
  reportsTitle: string;
  reportsSubtitle: string;
  farmPerformance: string;
  fieldComparison: string;
  predictionRecords: string;
  downloadWeekly: string;

  // Integration Settings
  integrationTitle: string;
  integrationSubtitle: string;
  connectionMode: string;
  rpiIpAddress: string;
  apiPort: string;
  apiKey: string;
  mqttBrokerUrl: string;
  mqttPort: string;
  mqttTopicPrefix: string;
  testConnection: string;
  saveSettings: string;
  connectionTested: string;

  // Common
  healthy: string;
  needsWater: string;
  lowMoisture: string;
  acres: string;
  language: string;
}

export const translations: Record<Locale, Translations> = {
  en: {
    appName: "KRISHIDRISHTI",
    tagline: "YOUR FARM, YOUR DIGITAL TWIN",
    farmWorkspace: "FARM WORKSPACE",
    demoBanner: "Demo workspace · Simulated readings — Sensor values and predictions are illustrative. Connect your Krishi rover to see verified live farm data.",
    demoBadge: "Demo Mode",
    notConnected: "Not connected",
    connected: "Connected",
    offline: "Hardware offline",
    syncing: "Synchronizing",
    errorState: "Connection error",

    navOverview: "Overview",
    navFields: "My Fields",
    navRover: "Rover",
    navCropHealth: "Crop Health",
    navReports: "Reports",
    navSettings: "Integration Settings",

    goodMorning: "Good morning, Farmer",
    welcomeSubtitle: "Here is what is happening across your farm today.",
    exportReport: "Export report",
    addField: "Add a field",
    heroHeading: "Every field has a story. Here is yours today.",
    heroStory: "Your digital twin is keeping an eye on your land, so you can focus on what matters most.",
    totalFarmArea: "Total farm area",
    soilMoisture: "Soil moisture",
    cropHealthScore: "Crop health score",
    needsAttention: "Needs attention",
    fieldConditions: "Field conditions",
    farmMap: "Your farm map",
    yourFields: "Your fields",
    farmAdvice: "Farm advice & recommendations",
    exploreMap: "Explore map",
    allFields: "All fields",
    moistureHealthy: "Moisture is well balanced",
    topUpNitrogen: "Top up nitrogen",
    giveWater: "Irrigate today",

    fieldsTitle: "My fields",
    fieldsSubtitle: "Explore your fields and the details that make each zone unique.",
    registerField: "Register a field",
    editBoundaries: "Edit boundaries",
    soilSnapshot: "Soil snapshot",
    viewHistory: "View field history",
    nutrient: "Nutrient",
    level: "Level",
    idealRange: "Ideal range",
    nitrogen: "Nitrogen (N)",
    phosphorus: "Phosphorus (P)",
    potassium: "Potassium (K)",
    fieldName: "Field name",
    crop: "Crop & variety",
    growingArea: "Growing area (acres)",
    cancel: "Cancel",
    saveField: "Add field",

    roverTitle: "Rover control",
    roverSubtitle: "Check in with your Krishi rover and plan its next field visit.",
    hardwareOffline: "Hardware offline",
    roverTelemetry: "Rover telemetry",
    batteryLevel: "Battery level",
    connection: "Connection",
    currentField: "Current field",
    missionStatus: "Mission status",
    missionControls: "Mission controls",
    autonomous: "Autonomous",
    manual: "Manual",
    destinationField: "Destination field",
    startMission: "Start mission",
    pauseMission: "Pause",
    resumeMission: "Resume",
    stopMission: "Stop",
    addWaypoint: "Add waypoint",
    emergencyStop: "Emergency stop",
    geofenceActive: "Geofence active",
    recentActivity: "Recent activity",
    confirmEmergencyStop: "Confirm emergency stop",
    confirmStartMission: "Confirm start patrol",
    roverEyebrow: "YOUR FARM ROVER",
    roverCheckingConnection: "Checking your rover connection…",
    roverSafetyNotice: "Safety check is active. Your rover will only move inside your selected field.",
    roverCompanionTitle: "Field Rover",
    roverDemoSubtitle: "Practice mode · Sample readings",
    roverLiveSubtitle: "Live updates from your field",
    roverDemoTag: "DEMO",
    roverLiveTag: "ONLINE",
    roverDemoLockedBadge: "Practice Mode",
    roverBatteryRemaining: "remaining",
    roverWifiLabel: "Farm Wi-Fi",
    roverDemoBridgeLabel: "Practice Mode",
    roverStatusPaused: "Paused",
    roverStatusPatrol: "Working in field",
    roverStatusReady: "Ready",
    roverControlsSubtitle: "Choose how to run the rover and which field to check",
    roverMoveForward: "Forward",
    roverMoveLeft: "Left",
    roverMoveReverse: "Back",
    roverMoveRight: "Right",
    roverGeofenceVerified: "Field boundary is safe",
    roverFooterNote: "The rover stays inside your field boundary. Use Emergency Stop anytime to halt it immediately.",
    roverConfirmEmergencyBody: "This will stop the rover right away. Use this if you see an obstacle, person, or animal in the path.",
    roverConfirmStartBody: "The rover will start checking your selected field. Please make sure the field path is clear.",
    roverConfirmCheck: "I have checked that the field path is clear and safe.",
    roverExecuteStop: "Stop Rover Now",
    roverStartPatrol: "Start Checking Field",
    roverNotifyEmergency: "Emergency stop sent. Rover has stopped.",
    roverNotifyCommandError: "Could not reach the rover. Please check the connection.",
    roverRemoteTitle: "Remote Drive & Arm Control",
    roverRemoteSubtitle: "Move the rover manually (F / B / L / R) and adjust the camera or sensor arm",
    roverServoTitle: "Camera & Sensor Arm (Servo)",
    roverServoCamera: "Camera Tilt",
    roverServoSensor: "Soil Sensor Arm",
    roverServoUp: "Up",
    roverServoCenter: "Center",
    roverServoDown: "Down",
    cropRoverSubtitle: "Leaf disease checks captured automatically by your rover in the field.",
    cropNoDetections: "No leaf problems found yet. Send the rover to check your field.",
    cropSeverity: "Severity",
    cropConfidence: "Match",
    cropTreatment: "What to do",

    cropHealthTitle: "Crop health",
    cropHealthSubtitle: "Upload a leaf photo for disease identification and treatment guidance.",
    checkLeaf: "Check a leaf",
    dropPhoto: "Drop a leaf photo here",
    checkThisLeaf: "Check this leaf",
    chooseAnother: "Choose another",
    photoPrivacyNotice: "Your photo stays in this browser session and is not uploaded without your permission.",
    illustrativeResult: "Diagnosis result",
    howToTakePhoto: "How to take a helpful photo",
    goodLight: "Natural lighting",
    inFocus: "Clear focus",
    oneLeaf: "Single leaf",
    askExpert: "Verify with an expert",

    reportsTitle: "Reports & insights",
    reportsSubtitle: "Farm trends and field comparisons to help you plan with confidence.",
    farmPerformance: "Farm performance",
    fieldComparison: "Field comparison",
    predictionRecords: "Prediction records",
    downloadWeekly: "Download report",

    integrationTitle: "Raspberry Pi & Hardware Integration",
    integrationSubtitle: "Configure local LAN (FastAPI) or remote cloud (MQTT) device connections.",
    connectionMode: "Connection mode",
    rpiIpAddress: "Raspberry Pi IP address / hostname",
    apiPort: "FastAPI port",
    apiKey: "API authentication key",
    mqttBrokerUrl: "MQTT broker URL",
    mqttPort: "MQTT port",
    mqttTopicPrefix: "MQTT topic prefix",
    testConnection: "Test connection",
    saveSettings: "Save integration settings",
    connectionTested: "Connection test completed",

    healthy: "Healthy",
    needsWater: "Needs water",
    lowMoisture: "Low moisture",
    acres: "acres",
    language: "Language",
  },

  ml: {
    appName: "കൃഷിദൃഷ്ടി",
    tagline: "നിങ്ങളുടെ കൃഷിയിടം, നിങ്ങളുടെ ഡിജിറ്റൽ ഇരട്ട",
    farmWorkspace: "കൃഷിയിട കാര്യാലയം",
    demoBanner: "ഡെമോ വർക്ക്സ്പേസ് · സാങ്കൽപ്പിക വിവരങ്ങൾ — കാണിച്ചിരിക്കുന്ന സെൻസർ മൂല്യങ്ങളും പ്രവചനങ്ങളും മാതൃകകളാണ്. യഥാർത്ഥ വിവരങ്ങൾ കാണാൻ കൃഷി റോവർ ബന്ധിപ്പിക്കുക.",
    demoBadge: "ഡെമോ മോഡ്",
    notConnected: "ബന്ധിപ്പിച്ചിട്ടില്ല",
    connected: "ബന്ധിപ്പിച്ചു",
    offline: "ഹാർഡ്‌വെയർ ഓഫ്ലൈൻ",
    syncing: "സിൻക്രൊണൈസ് ചെയ്യുന്നു",
    errorState: "കണക്ഷൻ പിശക്",

    navOverview: "അവലോകനം",
    navFields: "എന്റെ പാടങ്ങൾ",
    navRover: "റോവർ നിയന്ത്രണം",
    navCropHealth: "വിള ആരോഗ്യം",
    navReports: "റിപ്പോർട്ടുകൾ",
    navSettings: "ഹാർഡ്‌വെയർ ക്രമീകരണങ്ങൾ",

    goodMorning: "സുപ്രഭാതം, കർഷക സുഹൃത്തേ",
    welcomeSubtitle: "നിങ്ങളുടെ കൃഷിയിടത്തിലെ ഇന്നത്തെ അവസ്ഥകൾ താഴെ കാണാം.",
    exportReport: "റിപ്പോർട്ട് ഡൗൺലോഡ്",
    addField: "പുതിയ പാടം ചേർക്കുക",
    heroHeading: "ഓരോ പാടത്തിനും ഒരു കഥയുണ്ട്. ഇന്നത്തേത് ഇതാ.",
    heroStory: "നിങ്ങളുടെ ഡിജിറ്റൽ ഇരട്ട കൃഷിയിടം നിരീക്ഷിക്കുന്നു; നിങ്ങൾക്ക് പ്രധാനപ്പെട്ട കാര്യങ്ങളിൽ ശ്രദ്ധിക്കാം.",
    totalFarmArea: "ആകെ വിസ്തൃതി",
    soilMoisture: "മണ്ണിലെ ഈർപ്പം",
    cropHealthScore: "വിള ആരോഗ്യ സ്കോർ",
    needsAttention: "ശ്രദ്ധിക്കേണ്ടവ",
    fieldConditions: "മണ്ണ് അവസ്ഥകൾ",
    farmMap: "കൃഷിയിട ഭൂപടം",
    yourFields: "നിങ്ങളുടെ പാടങ്ങൾ",
    farmAdvice: "കാർഷിക നിർദ്ദേശങ്ങൾ",
    exploreMap: "മാപ്പ് കാണുക",
    allFields: "എല്ലാ പാടങ്ങളും",
    moistureHealthy: "ഈർപ്പം അനുയോജ്യമായ നിലയിൽ",
    topUpNitrogen: "നൈട്രജൻ വളം നൽകുക",
    giveWater: "ഇന്ന് നനയ്ക്കുക",

    fieldsTitle: "എന്റെ പാടങ്ങൾ",
    fieldsSubtitle: "ഓരോ പാടത്തിന്റെയും മണ്ണിന്റെയും വിളയുടെയും വിശദാംശങ്ങൾ കാണുക.",
    registerField: "പാടം രജിസ്റ്റർ ചെയ്യുക",
    editBoundaries: "അതിർത്തികൾ മാറ്റുക",
    soilSnapshot: "മണ്ണ് സാമ്പിൾ വിവരങ്ങൾ",
    viewHistory: "ചരിത്രം കാണുക",
    nutrient: "പോഷകങ്ങൾ",
    level: "അളവ്",
    idealRange: "ആവശ്യമായ അളവ്",
    nitrogen: "നൈട്രജൻ (N)",
    phosphorus: "ഫോസ്ഫറസ് (P)",
    potassium: "പൊട്ടാസ്യം (K)",
    fieldName: "പാടത്തിന്റെ പേര്",
    crop: "വിളയും ഇനവും",
    growingArea: "വിസ്തീർണ്ണം (ഏക്കർ)",
    cancel: "റദ്ദാക്കുക",
    saveField: "പാടം ചേർക്കുക",

    roverTitle: "റോവർ നിയന്ത്രണം",
    roverSubtitle: "കൃഷി റോവറിന്റെ അവസ്ഥ പരിശോധിക്കുകയും പുതിയ ദൗത്യങ്ങൾ നൽകുകയും ചെയ്യുക.",
    hardwareOffline: "റോവർ ഓഫ്ലൈൻ",
    roverTelemetry: "റോവർ ടെലിമെട്രി",
    batteryLevel: "ബാറ്ററി ചാർജ്ജ്",
    connection: "കണക്ഷൻ",
    currentField: "നിലവിലെ പാടം",
    missionStatus: "ദൗത്യ നില",
    missionControls: "ദൗത്യ നിയന്ത്രണം",
    autonomous: "സ്വയം നിയന്ത്രിതം",
    manual: "മാനുവൽ",
    destinationField: "പോകേണ്ട സ്ഥലം",
    startMission: "ദൗത്യം തുടങ്ങുക",
    pauseMission: "താൽക്കാലികമായി നിർത്തുക",
    resumeMission: "തുടരുക",
    stopMission: "പൂർണ്ണമായി നിർത്തുക",
    addWaypoint: "പോയിന്റ് ചേർക്കുക",
    emergencyStop: "അടിയന്തര സ്റ്റോപ്പ്",
    geofenceActive: "ജിയോഫെൻസ് സജീവം",
    recentActivity: "സമീപകാല പ്രവർത്തനങ്ങൾ",
    confirmEmergencyStop: "അടിയന്തര സ്റ്റോപ്പ് സ്ഥിരീകരിക്കുക",
    confirmStartMission: "പരിശോധന തുടങ്ങുന്നത് സ്ഥിരീകരിക്കുക",
    roverEyebrow: "നിങ്ങളുടെ കൃഷി റോവർ",
    roverCheckingConnection: "റോവർ കണക്ഷൻ പരിശോധിക്കുന്നു…",
    roverSafetyNotice: "സുരക്ഷാ പരിശോധന സജീവമാണ്. തിരഞ്ഞെടുത്ത വയലിനുള്ളിൽ മാത്രമേ റോവർ നീങ്ങുകയുള്ളൂ.",
    roverCompanionTitle: "ഫീൽഡ് റോവർ",
    roverDemoSubtitle: "പരിശീലന മോഡ് · സാമ്പിൾ വിവരങ്ങൾ",
    roverLiveSubtitle: "വയലിൽ നിന്നുള്ള തത്സമയ വിവരങ്ങൾ",
    roverDemoTag: "ഡെമോ",
    roverLiveTag: "ഓൺലൈൻ",
    roverDemoLockedBadge: "പരിശീലന മോഡ്",
    roverBatteryRemaining: "ബാക്കി",
    roverWifiLabel: "ഫാം വൈ-ഫൈ",
    roverDemoBridgeLabel: "പരിശീലന മോഡ്",
    roverStatusPaused: "താൽക്കാലികമായി നിർത്തി",
    roverStatusPatrol: "വയലിൽ പ്രവർത്തിക്കുന്നു",
    roverStatusReady: "തയ്യാർ",
    roverControlsSubtitle: "റോവർ എങ്ങനെ പ്രവർത്തിക്കണമെന്നും ഏത് വയൽ പരിശോധിക്കണമെന്നും തിരഞ്ഞെടുക്കുക",
    roverMoveForward: "മുന്നോട്ട്",
    roverMoveLeft: "ഇടത്തോട്ട്",
    roverMoveReverse: "പിന്നോട്ട്",
    roverMoveRight: "വലത്തോട്ട്",
    roverGeofenceVerified: "വയൽ അതിർത്തി സുരക്ഷിതമാണ്",
    roverFooterNote: "റോവർ നിങ്ങളുടെ വയൽ അതിർത്തിക്കുള്ളിൽ തന്നെ നിൽക്കും. ഉടൻ നിർത്താൻ എപ്പോൾ വേണമെങ്കിലും അടിയന്തര സ്റ്റോപ്പ് ഉപയോഗിക്കാം.",
    roverConfirmEmergencyBody: "ഇത് റോവറിനെ ഉടൻ നിർത്തും. വഴിയിൽ തടസ്സങ്ങളോ ആളുകളോ മൃഗങ്ങളോ ഉണ്ടെങ്കിൽ ഇത് ഉപയോഗിക്കുക.",
    roverConfirmStartBody: "തിരഞ്ഞെടുത്ത വയൽ റോവർ പരിശോധിക്കാൻ തുടങ്ങും. വഴി തടസ്സങ്ങളില്ലെന്ന് ഉറപ്പാക്കുക.",
    roverConfirmCheck: "വയലിലെ വഴി സുരക്ഷിതവും തടസ്സങ്ങളില്ലാത്തതുമാണെന്ന് ഞാൻ ഉറപ്പുവരുത്തി.",
    roverExecuteStop: "ഇപ്പോൾ നിർത്തുക",
    roverStartPatrol: "പരിശോധന തുടങ്ങുക",
    roverNotifyEmergency: "അടിയന്തര സ്റ്റോപ്പ് അയച്ചു. റോവർ നിന്നു.",
    roverNotifyCommandError: "റോവറുമായി ബന്ധപ്പെടാനായില്ല. കണക്ഷൻ പരിശോധിക്കുക.",
    roverRemoteTitle: "റിമോട്ട് ഡ്രൈവും ആം നിയന്ത്രണവും",
    roverRemoteSubtitle: "റോവർ നേരിട്ട് നീക്കുക (മുന്നോട്ട് / പിന്നോട്ട് / ഇടത് / വലത്), ക്യാമറയും സെൻസർ ആമും ക്രമീകരിക്കുക",
    roverServoTitle: "ക്യാമറയും സെൻസർ ആമും (സെർവോ)",
    roverServoCamera: "ക്യാമറ ആംഗിൾ",
    roverServoSensor: "മണ്ണ് സെൻസർ ആം",
    roverServoUp: "മുകളിലേക്ക്",
    roverServoCenter: "നടുവിൽ",
    roverServoDown: "താഴേക്ക്",
    cropRoverSubtitle: "വയലിൽ നിന്ന് റോവർ സ്വയമേവ ശേഖരിച്ച ഇല രോഗ പരിശോധനകൾ.",
    cropNoDetections: "ഇതുവരെ ഇല രോഗങ്ങളൊന്നും കണ്ടെത്തിയിട്ടില്ല. വയൽ പരിശോധിക്കാൻ റോവർ അയയ്ക്കുക.",
    cropSeverity: "തീവ്രത",
    cropConfidence: "കൃത്യത",
    cropTreatment: "ചെയ്യേണ്ടത്",

    cropHealthTitle: "വിള ആരോഗ്യം",
    cropHealthSubtitle: "ഇലയുടെ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്ത് രോഗനിർണ്ണയവും പ്രതിവിധിയും അറിയുക.",
    checkLeaf: "ഇല പരിശോധിക്കുക",
    dropPhoto: "ഇലയുടെ ചിത്രം ഇവിടെ നൽകുക",
    checkThisLeaf: "രോഗപരിശോധന നടത്തുക",
    chooseAnother: "മറ്റൊരു ചിത്രം തിരഞ്ഞെടുക്കുക",
    photoPrivacyNotice: "നിങ്ങളുടെ ഫോട്ടോ ഈ ബ്രൗസറിൽ മാത്രമേ സൂക്ഷിക്കപ്പെടുന്നുള്ളൂ.",
    illustrativeResult: "പരിശോധനാ ഫലം",
    howToTakePhoto: "നല്ല ഫോട്ടോ എടുക്കുന്ന വിധം",
    goodLight: "സ്വാഭാവിക വെളിച്ചം",
    inFocus: "വ്യക്തമായ ചിത്രം",
    oneLeaf: "ഒരു ഇല മാത്രം",
    askExpert: "വിദഗ്ദ്ധോപദേശം തേടുക",

    reportsTitle: "റിപ്പോർട്ടുകൾ",
    reportsSubtitle: "കൃഷിയിടത്തിലെ മാറ്റങ്ങളും മുന്നൊരുക്കങ്ങളും വിലയിരുത്തുക.",
    farmPerformance: "മൊത്തം പുരോഗതി",
    fieldComparison: "പാടങ്ങൾ തമ്മിലുള്ള താരതമ്യം",
    predictionRecords: "പ്രവചന രേഖകൾ",
    downloadWeekly: "റിപ്പോർട്ട് ഡൗൺലോഡ്",

    integrationTitle: "റാസ്‌പ്‌ബെറി പൈ & ഹാർഡ്‌വെയർ ക്രമീകരണങ്ങൾ",
    integrationSubtitle: "ലോക്കൽ വൈഫൈ (FastAPI) അല്ലെങ്കിൽ ക്ലൗഡ് (MQTT) വഴി റോവറുമായി ബന്ധിപ്പിക്കുക.",
    connectionMode: "കണക്ഷൻ രീതി",
    rpiIpAddress: "റാസ്‌പ്‌ബെറി പൈ IP വിലാസം",
    apiPort: "FastAPI പോർട്ട്",
    apiKey: "ഓതന്റിക്കേഷൻ കീ",
    mqttBrokerUrl: "MQTT ബ്രോക്കർ URL",
    mqttPort: "MQTT പോർട്ട്",
    mqttTopicPrefix: "MQTT ടോപ്പിക് പ്രിഫിക്സ്",
    testConnection: "കണക്ഷൻ പരിശോധിക്കുക",
    saveSettings: "ക്രമീകരണങ്ങൾ സൂക്ഷിക്കുക",
    connectionTested: "പരിശോധന പൂർത്തിയായി",

    healthy: "ആരോഗ്യമുള്ളത്",
    needsWater: "നന ആവശ്യമുണ്ട്",
    lowMoisture: "കുറഞ്ഞ ഈർപ്പം",
    acres: "ഏക്കർ",
    language: "ഭാഷ",
  },

  hi: {
    appName: "कृषिदृष्टि",
    tagline: "आपका खेत, आपका डिजिटल ट्विन",
    farmWorkspace: "फार्म वर्कस्पेस",
    demoBanner: "डेमो कार्यक्षेत्र · सांकेतिक डेटा — प्रदर्शित सेंसर मान और भविष्यवाणियां उदाहरण मात्र हैं। वास्तविक डेटा देखने के लिए कृषि रोवर कनेक्ट करें।",
    demoBadge: "डेमो मोड",
    notConnected: "कनेक्ट नहीं है",
    connected: "सफलतापूर्वक कनेक्टेड",
    offline: "हार्डवेयर ऑफ़लाइन",
    syncing: "सिंक्रोनाइज़ हो रहा है",
    errorState: "कनेक्शन त्रुटि",

    navOverview: "अवलोकन",
    navFields: "मेरे खेत",
    navRover: "रोवर नियंत्रण",
    navCropHealth: "फसल स्वास्थ्य",
    navReports: "रिपोर्ट्स",
    navSettings: "हार्डवेयर सेटिंग्स",

    goodMorning: "शुभ प्रभात, किसान भाई",
    welcomeSubtitle: "आज आपके खेत की ताज़ा स्थिति नीचे दी गई है।",
    exportReport: "रिपोर्ट डाउनलोड",
    addField: "नया खेत जोड़ें",
    heroHeading: "हर खेत की एक कहानी है। यहाँ है आपकी आज की स्थिति।",
    heroStory: "आपका डिजिटल ट्विन लगातार खेत पर नज़र रख रहा है, ताकि आप जरूरी कामों पर ध्यान दे सकें।",
    totalFarmArea: "कुल खेत क्षेत्रफल",
    soilMoisture: "मिट्टी की नमी",
    cropHealthScore: "फसल स्वास्थ्य स्कोर",
    needsAttention: "ध्यान देने योग्य",
    fieldConditions: "मिट्टी की स्थिति",
    farmMap: "खेत का नक्शा",
    yourFields: "आपके खेत",
    farmAdvice: "खेती सलाह व सुझाव",
    exploreMap: "नक्शा देखें",
    allFields: "सभी खेत",
    moistureHealthy: "नमी संतुलित है",
    topUpNitrogen: "नाइट्रोजन खाद दें",
    giveWater: "आज सिंचाई करें",

    fieldsTitle: "मेरे खेत",
    fieldsSubtitle: "अपने खेतों और उनकी मिट्टी की विशेष जानकारी देखें।",
    registerField: "खेत पंजीकृत करें",
    editBoundaries: "सीमाएं बदलें",
    soilSnapshot: "मिट्टी का नमूना",
    viewHistory: "खेत का इतिहास",
    nutrient: "पोषक तत्व",
    level: "मात्रा",
    idealRange: "आदर्श सीमा",
    nitrogen: "नाइट्रोजन (N)",
    phosphorus: "फास्फोरस (P)",
    potassium: "पोटेशियम (K)",
    fieldName: "खेत का नाम",
    crop: "फसल व किस्म",
    growingArea: "क्षेत्रफल (एकड़)",
    cancel: "रद्द करें",
    saveField: "खेत जोड़ें",

    roverTitle: "रोवर नियंत्रण",
    roverSubtitle: "अपने कृषि रोवर की स्थिति जांचें और नए मिशन सेट करें।",
    hardwareOffline: "रोवर ऑफ़लाइन",
    roverTelemetry: "रोवर टेलीमेट्री",
    batteryLevel: "बैटरी स्तर",
    connection: "कनेक्शन",
    currentField: "वर्तमान खेत",
    missionStatus: "मिशन स्थिति",
    missionControls: "मिशन नियंत्रण",
    autonomous: "स्वचालित (ऑटोनॉमस)",
    manual: "मैनुअल",
    destinationField: "गंतव्य खेत",
    startMission: "मिशन शुरू करें",
    pauseMission: "रोकें (पॉज)",
    resumeMission: "जारी रखें",
    stopMission: "समाप्त करें",
    addWaypoint: "वेपॉइंट जोड़ें",
    emergencyStop: "आपातकालीन स्टॉप",
    geofenceActive: "जियोफेंस सक्रिय",
    recentActivity: "हाल की गतिविधियां",
    confirmEmergencyStop: "आपातकालीन स्टॉप की पुष्टि करें",
    confirmStartMission: "खेत की जांच शुरू करने की पुष्टि करें",
    roverEyebrow: "आपका खेत रोवर",
    roverCheckingConnection: "रोवर कनेक्शन की जांच हो रही है…",
    roverSafetyNotice: "सुरक्षा जांच चालू है। रोवर केवल आपके चुने हुए खेत के अंदर ही चलेगा।",
    roverCompanionTitle: "खेत रोवर",
    roverDemoSubtitle: "अभ्यास मोड · नमूना जानकारी",
    roverLiveSubtitle: "खेत से सीधी जानकारी",
    roverDemoTag: "डेमो",
    roverLiveTag: "ऑनलाइन",
    roverDemoLockedBadge: "अभ्यास मोड",
    roverBatteryRemaining: "बाकी",
    roverWifiLabel: "फार्म वाई-फाई",
    roverDemoBridgeLabel: "अभ्यास मोड",
    roverStatusPaused: "रुका हुआ",
    roverStatusPatrol: "खेत में काम कर रहा है",
    roverStatusReady: "तैयार",
    roverControlsSubtitle: "चुनें कि रोवर कैसे चलेगा और किस खेत की जांच करनी है",
    roverMoveForward: "आगे",
    roverMoveLeft: "बाएं",
    roverMoveReverse: "पीछे",
    roverMoveRight: "दाएं",
    roverGeofenceVerified: "खेत की सीमा सुरक्षित है",
    roverFooterNote: "रोवर आपके खेत की सीमा के अंदर ही रहेगा। तुरंत रोकने के लिए कभी भी आपातकालीन स्टॉप दबाएं।",
    roverConfirmEmergencyBody: "इससे रोवर तुरंत रुक जाएगा। रास्ते में कोई रुकावट, व्यक्ति या जानवर होने पर इसका उपयोग करें।",
    roverConfirmStartBody: "रोवर आपके चुने हुए खेत की जांच शुरू करेगा। कृपया सुनिश्चित करें कि रास्ता साफ है।",
    roverConfirmCheck: "मैंने जांच कर ली है कि खेत का रास्ता साफ और सुरक्षित है।",
    roverExecuteStop: "रोवर अभी रोकें",
    roverStartPatrol: "जांच शुरू करें",
    roverNotifyEmergency: "आपातकालीन स्टॉप भेजा गया। रोवर रुक गया है।",
    roverNotifyCommandError: "रोवर से संपर्क नहीं हो सका। कृपया कनेक्शन जांचें।",
    roverRemoteTitle: "रिमोट ड्राइव और आर्म नियंत्रण",
    roverRemoteSubtitle: "रोवर को हाथ से चलाएं (आगे / पीछे / बाएं / दाएं) और कैमरा या सेंसर आर्म सेट करें",
    roverServoTitle: "कैमरा और सेंसर आर्म (सर्वो)",
    roverServoCamera: "कैमरा झुकाव",
    roverServoSensor: "मिट्टी सेंसर आर्म",
    roverServoUp: "ऊपर",
    roverServoCenter: "बीच में",
    roverServoDown: "नीचे",
    cropRoverSubtitle: "खेत में आपके रोवर द्वारा अपने आप की गई पत्ती रोग की जांच।",
    cropNoDetections: "अभी तक कोई पत्ती रोग नहीं मिला है। खेत की जांच के लिए रोवर भेजें।",
    cropSeverity: "गंभीरता",
    cropConfidence: "सटीकता",
    cropTreatment: "क्या करें",

    cropHealthTitle: "फसल स्वास्थ्य",
    cropHealthSubtitle: "रोग पहचान और उपचार सलाह के लिए पत्ती की फोटो अपलोड करें।",
    checkLeaf: "पत्ती की जांच करें",
    dropPhoto: "पत्ती की फोटो यहाँ डालें",
    checkThisLeaf: "रोग की जांच करें",
    chooseAnother: "दूसरी फोटो चुनें",
    photoPrivacyNotice: "आपकी फोटो इसी ब्राउज़र में सुरक्षित रहती है, बिना अनुमति कहीं अपलोड नहीं होती।",
    illustrativeResult: "जांच परिणाम",
    howToTakePhoto: "सही फोटो कैसे खींचें",
    goodLight: "प्राकृतिक रोशनी",
    inFocus: "साफ व स्पष्ट",
    oneLeaf: "केवल एक पत्ती",
    askExpert: "कृषि विशेषज्ञ से पुष्टि करें",

    reportsTitle: "रिपोर्ट्स और जानकारी",
    reportsSubtitle: "खेत के रुझान और विश्लेषण जिससे आप बेहतर निर्णय ले सकें।",
    farmPerformance: "खेत का प्रदर्शन",
    fieldComparison: "खेतों की तुलना",
    predictionRecords: "अनुमान रिकॉर्ड",
    downloadWeekly: "साप्ताहिक रिपोर्ट डाउनलोड",

    integrationTitle: "रास्पबेरी पाई एवं हार्डवेयर सेटिंग्स",
    integrationSubtitle: "लोकल वाई-फाई (FastAPI) या क्लाउड (MQTT) डिवाइस कनेक्शन सेट करें।",
    connectionMode: "कनेक्शन मोड",
    rpiIpAddress: "रास्पबेरी पाई IP पता",
    apiPort: "FastAPI पोर्ट",
    apiKey: "प्रमाणीकरण कुंजी (API Key)",
    mqttBrokerUrl: "MQTT ब्रोकर URL",
    mqttPort: "MQTT पोर्ट",
    mqttTopicPrefix: "MQTT टॉपिक प्रीफिक्स",
    testConnection: "कनेक्शन टेस्ट करें",
    saveSettings: "सेटिंग्स सुरक्षित करें",
    connectionTested: "कनेक्शन टेस्ट पूरा हुआ",

    healthy: "स्वस्थ",
    needsWater: "पानी चाहिए",
    lowMoisture: "कम नमी",
    acres: "एकड़",
    language: "भाषा",
  },
};

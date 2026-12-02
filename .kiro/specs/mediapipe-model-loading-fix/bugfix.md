# Bugfix Requirements Document

## Introduction

This document addresses a critical bug in the sign language recognition application where MediaPipe Hand Landmarker fails to initialize when accessing the camera. The error "Unable to open zip archive" occurs because the required model file (`hand_landmarker.task`) is missing from the web application's public directory. This prevents the application from detecting hand landmarks, making the core functionality completely non-operational.

The bug impacts all users attempting to use the camera-based sign language recognition feature, as the MediaPipe initialization is a prerequisite for hand detection.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN the application attempts to access the camera and initialize MediaPipe Hand Landmarker THEN the system fails with error "Unable to open zip archive" and displays "⚠ Gagal memuat MediaPipe: UNKNOWN: Unable to open zip archive"

1.2 WHEN the useHandLandmarker hook executes HandLandmarker.createFromOptions with MODEL_PATH="/hand_landmarker.task" THEN the system throws an error because the file does not exist at `/web/public/hand_landmarker.task`

1.3 WHEN the MediaPipe initialization fails THEN the application cannot detect hand landmarks and the camera feed becomes unusable for sign language recognition

### Expected Behavior (Correct)

2.1 WHEN the application attempts to access the camera and initialize MediaPipe Hand Landmarker THEN the system SHALL successfully load the model file from `/web/public/hand_landmarker.task` and initialize without errors

2.2 WHEN the useHandLandmarker hook executes HandLandmarker.createFromOptions with MODEL_PATH="/hand_landmarker.task" THEN the system SHALL find the model file, load it successfully, and return a ready HandLandmarker instance

2.3 WHEN the MediaPipe initialization succeeds THEN the application SHALL be ready to detect hand landmarks from the camera feed and the `ready` state SHALL be set to `true`

### Unchanged Behavior (Regression Prevention)

3.1 WHEN MediaPipe is successfully initialized THEN the system SHALL CONTINUE TO use GPU acceleration when available as configured with `delegate: "GPU"`

3.2 WHEN the detectHands function is called with a video element and timestamp THEN the system SHALL CONTINUE TO return hand detection results using `detectForVideo` method

3.3 WHEN the component unmounts THEN the system SHALL CONTINUE TO properly cleanup resources by calling `detector.close()`

3.4 WHEN WASM files are loaded from CDN THEN the system SHALL CONTINUE TO use the URL "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"

3.5 WHEN MediaPipe is configured THEN the system SHALL CONTINUE TO use the settings: numHands=2, minHandDetectionConfidence=0.5, minHandPresenceConfidence=0.5, minTrackingConfidence=0.5, runningMode="VIDEO"

---

## Bug Condition Methodology

### Bug Condition Function

```pascal
FUNCTION isBugCondition(X)
  INPUT: X of type MediaPipeInitializationContext
  OUTPUT: boolean
  
  // Returns true when the model file is missing or inaccessible
  RETURN NOT file_exists(X.modelPath) OR NOT file_readable(X.modelPath)
END FUNCTION
```

Where `MediaPipeInitializationContext` includes:
- `modelPath`: The path to the hand_landmarker.task file
- `wasmUrl`: The URL to MediaPipe WASM files
- `configuration`: MediaPipe configuration options

### Property Specification

```pascal
// Property: Fix Checking - Model File Availability
FOR ALL X WHERE isBugCondition(X) DO
  result ← initializeMediaPipe'(X)
  ASSERT file_exists(X.modelPath) 
    AND result.status = "success" 
    AND result.detector != null
    AND result.ready = true
    AND no_error_thrown(result)
END FOR
```

### Preservation Property

```pascal
// Property: Preservation Checking - Existing Functionality
FOR ALL X WHERE NOT isBugCondition(X) DO
  ASSERT initializeMediaPipe(X) = initializeMediaPipe'(X)
END FOR
```

This ensures that when the model file is present and accessible, the fixed code behaves identically to the original implementation in terms of:
- Configuration settings (GPU delegation, confidence thresholds, running mode)
- Detection behavior (detectForVideo functionality)
- Resource cleanup (close method)
- WASM loading mechanism

---

## Concrete Counterexample

**Input that triggers the bug:**
```javascript
{
  modelPath: "/hand_landmarker.task",
  actualFilePath: "/web/public/hand_landmarker.task",
  fileExists: false,  // <-- Bug condition
  wasmUrl: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
  configuration: {
    delegate: "GPU",
    runningMode: "VIDEO",
    numHands: 2,
    // ... other settings
  }
}
```

**Current behavior (F):**
- Throws: "Unable to open zip archive"
- Error state set
- Application unusable

**Expected behavior (F'):**
- Model file present at path
- Successful initialization
- Application ready for hand detection

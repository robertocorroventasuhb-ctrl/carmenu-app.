import type { ExpoConfig } from "expo/config";

const TEXTO_CAMARA =
  "CarmenU usa la cámara para que tomes una foto del problema que quieres reportar.";
const TEXTO_FOTOS =
  "CarmenU necesita acceder a tus fotos para que elijas la imagen del problema que quieres reportar.";
const TEXTO_UBICACION =
  "CarmenU usa tu ubicación solo mientras llenas un reporte, para marcar en el mapa dónde está el problema. Si no la compartes, puedes colocar el punto a mano.";

const config: ExpoConfig = {
  name: "CarmenU",
  slug: "carmenu",
  scheme: "carmenu",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  ios: {
    bundleIdentifier: "com.carmenu.reportes",
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      NSCameraUsageDescription: TEXTO_CAMARA,
      NSPhotoLibraryUsageDescription: TEXTO_FOTOS,
      NSLocationWhenInUseUsageDescription: TEXTO_UBICACION,
      CFBundleDevelopmentRegion: "es",
    },
  },
  android: {
    package: "com.carmenu.reportes",
    adaptiveIcon: {
      backgroundColor: "#0B7285",
      foregroundImage: "./assets/android-icon-foreground.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
    permissions: ["CAMERA", "ACCESS_COARSE_LOCATION", "ACCESS_FINE_LOCATION"],
    blockedPermissions: ["android.permission.RECORD_AUDIO", "android.permission.ACCESS_BACKGROUND_LOCATION"],
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#0B7285",
      },
    ],
    [
      "expo-image-picker",
      {
        cameraPermission: TEXTO_CAMARA,
        photosPermission: TEXTO_FOTOS,
        microphonePermission: false,
      },
    ],
    [
      "expo-location",
      {
        locationWhenInUsePermission: TEXTO_UBICACION,
        isAndroidBackgroundLocationEnabled: false,
        isIosBackgroundLocationEnabled: false,
      },
    ],
    [
      "react-native-maps",
      {
        // Android usa Google Maps y necesita su clave. iPhone usa Apple Maps y no necesita ninguna.
        androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY_ANDROID,
      },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: {
    router: {},
    eas: { projectId: process.env.EAS_PROJECT_ID },
  },
};

export default config;

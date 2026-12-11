import type { ExpoConfig } from "expo/config";

// Nombre visible de la app. Para cambiarlo, cambia solo esta línea (la app lo lee de aquí)
// y NOMBRE_APP en api/src/lib/legal.ts para las páginas web.
const NOMBRE = "Vista Carmelita";

const TEXTO_CAMARA =
  `${NOMBRE} usa la cámara para que tomes una foto del problema que quieres reportar.`;
const TEXTO_FOTOS =
  `${NOMBRE} necesita acceder a tus fotos para que elijas la imagen del problema que quieres reportar.`;
const TEXTO_UBICACION =
  `${NOMBRE} usa tu ubicación solo mientras llenas un reporte, para marcar en el mapa dónde está el problema. Si no la compartes, puedes colocar el punto a mano.`;

const config: ExpoConfig = {
  name: NOMBRE,
  slug: "carmenu",
  owner: "mateo0018s-team",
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
      backgroundColor: "#5B11A8",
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
        backgroundColor: "#5B11A8",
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
    eas: { projectId: "f2614d3f-1d20-46b5-84a0-60682c21e523" },
  },
};

export default config;

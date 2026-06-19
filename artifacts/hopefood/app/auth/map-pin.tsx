import React, { useState, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCENT = "#F472B6";

// HTML for Leaflet map embedded in WebView
function buildMapHtml(lat: number, lng: number) {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { width: 100%; height: 100vh; }
  #crosshair {
    position: absolute; top: 50%; left: 50%; z-index: 1000;
    transform: translate(-50%, -110%);
    pointer-events: none;
  }
  #crosshair svg { filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4)); }
  #coords {
    position: absolute; bottom: 80px; left: 50%; transform: translateX(-50%);
    background: rgba(0,0,0,0.75); color: #fff;
    padding: 8px 16px; border-radius: 20px; font-size: 13px;
    z-index: 1000; white-space: nowrap; font-family: monospace;
  }
  #confirmBtn {
    position: absolute; bottom: 20px; left: 20px; right: 20px;
    background: #F472B6; color: #000; border: none;
    padding: 14px; border-radius: 14px; font-size: 16px;
    font-weight: 700; z-index: 1000; cursor: pointer;
  }
</style>
</head>
<body>
<div id="map"></div>
<div id="crosshair">
  <svg width="40" height="56" viewBox="0 0 40 56">
    <path d="M20 0C9 0 0 9 0 20C0 34 20 56 20 56C20 56 40 34 40 20C40 9 31 0 20 0Z" fill="#F472B6"/>
    <circle cx="20" cy="20" r="8" fill="white"/>
  </svg>
</div>
<div id="coords">13.7563, 100.5018</div>
<button id="confirmBtn" onclick="confirm()">📍 ยืนยันตำแหน่งนี้</button>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var map = L.map('map', { zoomControl: true }).setView([${lat}, ${lng}], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map);
  var coordEl = document.getElementById('coords');
  function updateCoords() {
    var c = map.getCenter();
    coordEl.textContent = c.lat.toFixed(6) + ', ' + c.lng.toFixed(6);
  }
  map.on('move', updateCoords);
  map.on('moveend', updateCoords);
  updateCoords();
  function confirm() {
    var c = map.getCenter();
    var msg = JSON.stringify({ lat: c.lat, lng: c.lng });
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(msg);
    } else {
      window.parent.postMessage(msg, '*');
    }
  }
</script>
</body>
</html>`;
}

export default function MapPinScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [initLat, setInitLat] = useState(13.7563);
  const [initLng, setInitLng] = useState(100.5018);
  const [gpsLoading, setGpsLoading] = useState(true);
  const [WebViewComponent, setWebViewComponent] = useState<any>(null);

  useEffect(() => {
    // Load WebView dynamically (not available on web SSR)
    if (Platform.OS !== "web") {
      import("react-native-webview").then(m => setWebViewComponent(() => m.WebView));
    }
    // Get GPS
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          setInitLat(loc.coords.latitude);
          setInitLng(loc.coords.longitude);
        }
      } catch { }
      setGpsLoading(false);
    })();
  }, []);

  const handleMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent?.data || event.data);
      if (data.lat && data.lng) {
        await AsyncStorage.setItem("@map_lat", String(data.lat));
        await AsyncStorage.setItem("@map_lng", String(data.lng));
        router.back();
      }
    } catch { }
  };

  // Web fallback — listen to iframe postMessage
  useEffect(() => {
    if (Platform.OS === "web") {
      const handler = async (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          if (data.lat && data.lng) {
            await AsyncStorage.setItem("@map_lat", String(data.lat));
            await AsyncStorage.setItem("@map_lng", String(data.lng));
            router.back();
          }
        } catch { }
      };
      window.addEventListener("message", handler);
      return () => window.removeEventListener("message", handler);
    }
  }, [router]);

  const mapHtml = buildMapHtml(initLat, initLng);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>เลือกตำแหน่งร้าน</Text>
        <View style={{ width: 22 }} />
      </View>

      {gpsLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={ACCENT} size="large" />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>กำลังโหลดแผนที่...</Text>
        </View>
      ) : Platform.OS === "web" ? (
        // Web: use iframe
        <iframe
          srcDoc={mapHtml}
          style={{ flex: 1, border: "none", width: "100%", height: "100%" }}
          title="map"
        />
      ) : WebViewComponent ? (
        <WebViewComponent
          source={{ html: mapHtml }}
          style={{ flex: 1 }}
          onMessage={handleMessage}
          javaScriptEnabled
          originWhitelist={["*"]}
        />
      ) : (
        <View style={styles.center}>
          <ActivityIndicator color={ACCENT} size="large" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});

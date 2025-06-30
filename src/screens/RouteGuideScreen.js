import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useRoute } from '@react-navigation/native';
import polyline from '@mapbox/polyline';

const TRANSPORT_MODES = [
  { key: "walking", icon: "🚶", label: "徒歩" },
  { key: "driving", icon: "🚗", label: "車" },
  { key: "bicycling", icon: "🚲", label: "自転車" },
  { key: "transit", icon: "🚆", label: "電車・バス" }
];

const modeColor = {
  walking: "#007aff",
  bicycling: "#34c759",
  driving: "#ff3b30",
  transit: "#8e44ad"
};

const STEP_MODE_ICON = {
  WALKING: "🚶", TRANSIT: "🚆", BUS: "🚌", SUBWAY: "🚇", RAIL: "🚉", FERRY: "⛴", TRAM: "🚋", TROLLEYBUS: "🚎", DEFAULT: "➡️"
};

const API_KEY = "AIzaSyDfc3L5TCD1xQVNzoenejQ63XEaf7vMizc";

// 住所→緯度経度
const geocode = async (address, apiKey) => {
  const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`);
  const data = await res.json();
  if (data.status === "OK") {
    const loc = data.results[0].geometry.location;
    return { latitude: loc.lat, longitude: loc.lng };
  }
  return null;
};

const getStepIcon = (step) => {
  if (step.travel_mode === "WALKING") return STEP_MODE_ICON.WALKING;
  if (step.travel_mode === "TRANSIT" && step.transit_details) {
    const vehicleType = step.transit_details.line?.vehicle?.type;
    return STEP_MODE_ICON[vehicleType?.toUpperCase()] || STEP_MODE_ICON.TRANSIT;
  }
  return STEP_MODE_ICON.DEFAULT;
};

const modeLabel = (m) => TRANSPORT_MODES.find(t => t.key === m)?.label || "";

export default function RouteGuideScreen() {
  const route = useRoute();
  const { spot, departure } = route.params || {};

  const [selectedModes, setSelectedModes] = useState(["walking"]);
  const [routesInfo, setRoutesInfo] = useState({});
  const [markers, setMarkers] = useState([]);
  const [region, setRegion] = useState(null);
  const [loading, setLoading] = useState(false);

  // 複数選択対応
  const toggleMode = (mode) => {
    setSelectedModes((prev) =>
      prev.includes(mode)
        ? prev.filter((m) => m !== mode)
        : [...prev, mode]
    );
  };

  useEffect(() => {
    (async () => {
      if (!departure || !spot || selectedModes.length === 0) return;
      setLoading(true);
      setRoutesInfo({});
      // 目的地
      const destStr = spot.place?.city || spot.place?.prefecture || spot.title;
      // 出発地・目的地を座標に
      const startLoc = await geocode(departure, API_KEY);
      const endLoc = await geocode(destStr, API_KEY);

      if (!startLoc || !endLoc) {
        setLoading(false);
        return;
      }
      setMarkers([startLoc, endLoc]);
      setRegion({
        latitude: (startLoc.latitude + endLoc.latitude) / 2,
        longitude: (startLoc.longitude + endLoc.longitude) / 2,
        latitudeDelta: Math.abs(startLoc.latitude - endLoc.latitude) * 2.5 || 0.1,
        longitudeDelta: Math.abs(startLoc.longitude - endLoc.longitude) * 2.5 || 0.1,
      });

      // 各モードでAPI取得
      const info = {};
      for (const mode of selectedModes) {
        let url = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(departure)}&destination=${encodeURIComponent(destStr)}&mode=${mode}&language=ja&key=${API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.status === "OK" && data.routes[0]) {
          const poly = polyline.decode(data.routes[0].overview_polyline.points);
          const leg = data.routes[0].legs[0];
          // stepsごとにpolyline（特にtransitモードは必須）
          let steps = Array.isArray(leg.steps) ? leg.steps.map((s) => ({
            instruction: s.html_instructions.replace(/<[^>]+>/g, ''),
            distance: s.distance.text,
            duration: s.duration.text,
            travel_mode: s.travel_mode,
            transit_details: s.transit_details,
            polylineCoords: s.polyline ? polyline.decode(s.polyline.points).map(([lat, lng]) => ({ latitude: lat, longitude: lng })) : []
          })) : [];
          info[mode] = {
            coords: poly.map(([lat, lng]) => ({ latitude: lat, longitude: lng })),
            distance: leg.distance.text,
            duration: leg.duration.text,
            steps,
            mode,
          };
        } else {
          info[mode] = null;
        }
      }
      setRoutesInfo(info);
      setLoading(false);
    })();
  }, [departure, spot, selectedModes]);

  return (
    <View style={{ flex: 1 }}>
      {/* 地図 */}
      {loading || !region ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color="#007aff" />
      ) : (
        <MapView
          style={{ width: Dimensions.get('window').width, height: 280 }}
          region={region}
        >
          {markers[0] && <Marker coordinate={markers[0]} title="出発地" pinColor="blue" />}
          {markers[1] && <Marker coordinate={markers[1]} title="目的地" pinColor="red" />}
          {selectedModes.map((mode) => {
            if (!routesInfo[mode] || !routesInfo[mode].coords) return null;
            // transitは全stepを繋げて一本のPolylineに
            if (mode === "transit" && routesInfo[mode].steps && Array.isArray(routesInfo[mode].steps)) {
              let allCoords = [];
              routesInfo[mode].steps.forEach(step => {
                if (step.polylineCoords && step.polylineCoords.length > 0) {
                  allCoords = allCoords.concat(step.polylineCoords);
                }
              });
              return (
                <Polyline
                  key={mode}
                  coordinates={allCoords}
                  strokeWidth={6}
                  strokeColor={modeColor[mode]}
                />
              );
            } else {
              // その他はoverviewの線
              return (
                <Polyline
                  key={mode}
                  coordinates={routesInfo[mode].coords}
                  strokeWidth={5}
                  strokeColor={modeColor[mode]}
                />
              );
            }
          })}
        </MapView>
      )}

      {/* 横スライド式チップ */}
      <View style={{ paddingVertical: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modeRowScroll}>
          {TRANSPORT_MODES.map((mode) => (
            <TouchableOpacity
              key={mode.key}
              style={[
                styles.modeChip,
                selectedModes.includes(mode.key) && styles.modeChipActive
              ]}
              onPress={() => toggleMode(mode.key)}
            >
              <Text style={[
                styles.modeIcon,
                selectedModes.includes(mode.key) && { color: "#fff" }
              ]}>{mode.icon}</Text>
              <Text style={[
                styles.modeLabel,
                selectedModes.includes(mode.key) && { color: "#fff" }
              ]}>{mode.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 情報表示（複合step詳細も対応） */}
      <ScrollView style={styles.infoBox}>
        {loading ? (
          <ActivityIndicator color="#007aff" />
        ) : selectedModes.length === 0 ? (
          <Text style={{ color: "#888", marginTop: 12 }}>交通手段を選択してください</Text>
        ) : (
          selectedModes.map((mode) =>
            routesInfo[mode] ? (
              <View key={mode} style={{ marginBottom: 16 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 15, marginBottom: 2, color: modeColor[mode] }}>
                  {modeLabel(mode)}
                </Text>
                <Text style={styles.infoText}>距離：{routesInfo[mode].distance}</Text>
                <Text style={styles.infoText}>移動時間：{routesInfo[mode].duration}</Text>
                <Text style={styles.infoTitle}>経路詳細:</Text>
                {routesInfo[mode].steps && Array.isArray(routesInfo[mode].steps) && routesInfo[mode].steps.length > 0 ? (
                  routesInfo[mode].steps.map((step, i) => (
                    <View key={i} style={{ flexDirection: "row", alignItems: "center", marginLeft: 8, flexWrap: "wrap" }}>
                      <Text style={{ fontSize: 15 }}>{getStepIcon(step)} </Text>
                      <Text style={styles.infoStep}>
                        {step.instruction}（{step.distance}/{step.duration}
                        {step.travel_mode === "TRANSIT" && step.transit_details ?
                          `｜${step.transit_details.line?.short_name || ""}${step.transit_details.line?.name ? `(${step.transit_details.line.name})` : ""}｜${step.transit_details.departure_stop?.name || ""}→${step.transit_details.arrival_stop?.name || ""}` : ""}
                        )
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.infoStep}>経路詳細はありません</Text>
                )}
              </View>
            ) : (
              <Text key={mode} style={{ color: 'red' }}>{modeLabel(mode)}のルート取得不可</Text>
            )
          )
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  modeRowScroll: { flexDirection: 'row', paddingHorizontal: 10 },
  modeChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: "#007aff", marginRight: 10 },
  modeChipActive: { backgroundColor: "#007aff" },
  modeIcon: { fontSize: 16, marginRight: 4, color: "#007aff" },
  modeLabel: { fontSize: 14, color: "#007aff" },
  infoBox: { flex: 1, backgroundColor: "#fff", padding: 8, marginTop: 8 },
  infoText: { fontSize: 15, marginBottom: 2 },
  infoTitle: { fontSize: 13, fontWeight: 'bold', marginTop: 6 },
  infoStep: { fontSize: 12, marginLeft: 2 },
});

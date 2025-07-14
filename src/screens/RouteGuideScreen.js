import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  TextInput,
  FlatList,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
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
const SUMMARY_KEYWORDS = ["交差点", "駅", "バス停", "踏切", "入口", "出口", "乗り場", "停留所", "crossing", "station", "bus stop", "entrance", "exit"];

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
  if (!step) return STEP_MODE_ICON.DEFAULT;
  if (step.travel_mode === "WALKING") return STEP_MODE_ICON.WALKING;
  if (step.travel_mode === "TRANSIT" && step.transit_details) {
    const vehicleType = step.transit_details.line?.vehicle?.type;
    return STEP_MODE_ICON[vehicleType?.toUpperCase()] || STEP_MODE_ICON.TRANSIT;
  }
  return STEP_MODE_ICON.DEFAULT;
};

const modeLabel = (m) => TRANSPORT_MODES.find(t => t.key === m)?.label || "";

const extractSummary = (steps) => {
  return steps
    .map((step, i) => {
      const text = step.instruction || "";
      if (
        SUMMARY_KEYWORDS.some(w => text.includes(w)) ||
        (step.travel_mode === "TRANSIT")
      ) {
        return { idx: i, ...step };
      }
      return null;
    })
    .filter(Boolean);
};

const filterStepsByKeyword = (steps, keyword) => {
  if (!keyword) return [];
  return steps
    .map((step, i) => step.instruction.includes(keyword) ? { idx: i, ...step } : null)
    .filter(Boolean);
};

const ITEM_HEIGHT = 128;

export default function RouteGuideScreen() {
  const route = useRoute();
  const { spot, departure } = route.params || {};

  const [selectedMode, setSelectedMode] = useState("walking");
  const [routesInfo, setRoutesInfo] = useState({});
  const [markers, setMarkers] = useState([]);
  const [region, setRegion] = useState(null);
  const [loading, setLoading] = useState(false);

  const [detailMode, setDetailMode] = useState("step");
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [jumpInput, setJumpInput] = useState("");
  const [searchText, setSearchText] = useState("");

  const scrollRef = useRef(null);

  // モード単一選択
  const handleModeSelect = (mode) => {
    setSelectedMode(mode);
    setCurrentStepIdx(0);
    setJumpInput("");
    setSearchText("");
  };

  useEffect(() => {
    (async () => {
      if (!departure || !spot || !selectedMode) return;
      setLoading(true);
      setRoutesInfo({});

      // ★ここから↓ 新しいロジック
      const destStr =
        spot.place?.address ||
        spot.place?.name ||
        spot.place?.city ||
        spot.place?.prefecture ||
        spot.title;

      let originStr = departure;
      if (typeof departure === 'object' && departure.latitude && departure.longitude) {
        // 緯度経度→住所
        const geoRes = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${departure.latitude},${departure.longitude}&key=${API_KEY}`);
        const geoData = await geoRes.json();
        originStr = geoData.results?.[0]?.formatted_address || `${departure.latitude},${departure.longitude}`;
      }

      // destStrとoriginStrでAPIリクエスト
      const startLoc = typeof departure === 'object' ? departure : await geocode(originStr, API_KEY);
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

      // ↓ Directions API
      const url =
      `https://maps.googleapis.com/maps/api/directions/json` +
      `?origin=${encodeURIComponent(originStr)}` +
      `&destination=${encodeURIComponent(destStr)}` +
      `&mode=${selectedMode}` +
      `&language=ja` +
      (selectedMode === "transit"
        ? `&departure_time=${Math.floor(Date.now() / 1000)}`
        : "") +
      `&key=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === "OK" && data.routes[0]) {
        const poly = polyline.decode(data.routes[0].overview_polyline.points);
        const leg = data.routes[0].legs[0];
        const steps = Array.isArray(leg.steps) ? leg.steps.map((s) => ({
          instruction: s.html_instructions.replace(/<[^>]+>/g, ''),
          distance: s.distance.text,
          duration: s.duration.text,
          travel_mode: s.travel_mode,
          transit_details: s.transit_details,
          polylineCoords: s.polyline ? polyline.decode(s.polyline.points).map(([lat, lng]) => ({ latitude: lat, longitude: lng })) : []
        })) : [];

        setRoutesInfo({
          coords: poly.map(([lat, lng]) => ({ latitude: lat, longitude: lng })),
          distance: leg.distance.text,
          duration: leg.duration.text,
          steps,
          mode: selectedMode,
        });
      } else {
        setRoutesInfo({});
      }
      setLoading(false);
    })();
  }, [departure, spot, selectedMode]);

  useEffect(() => {
    if (detailMode !== "list") return;
    if (scrollRef.current && currentStepIdx > 0) {
      scrollRef.current.scrollToIndex({ index: currentStepIdx, animated: true });
    }
  }, [currentStepIdx, detailMode]);

  const renderStepItem = (steps, idx, step, i) => (
    <TouchableOpacity
      onPress={() => setCurrentStepIdx(i)}
      activeOpacity={0.85}
      style={[
        styles.currentStepCard,
        {
          marginVertical: 8,
          backgroundColor: i === idx ? "#f1f8ff" : "#f7f9fa",
          height: ITEM_HEIGHT,
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          width: "98%",
          alignSelf: "center",
        }
      ]}
    >
      {/* ステップ番号（中央・太字・大きめ） */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
        <Text style={[styles.stepNumText, { marginBottom: 0 }]}>
          {getStepIcon(step)}&nbsp;
        </Text>
        <Text style={{ fontSize: 22, fontWeight: "bold", color: "#007aff" }}>{i + 1}</Text>
        <Text style={{ fontSize: 18, color: "#888" }}>&nbsp;/&nbsp;{steps.length}</Text>
      </View>
      {/* 指示文 */}
      <Text style={styles.stepInstrText} numberOfLines={2} ellipsizeMode="tail">
        {step.instruction}
        {step.travel_mode === "TRANSIT" && step.transit_details ? (
          <>
            <Text style={{ color: "#8e44ad", fontWeight: "bold" }}>
              {` ｜${step.transit_details.line?.short_name || ""}${step.transit_details.line?.name ? `(${step.transit_details.line.name})` : ""}`}
            </Text>
            <Text style={{ color: "#3c40c6" }}>
              {` ｜${step.transit_details.departure_stop?.name}→${step.transit_details.arrival_stop?.name}`}
            </Text>
          </>
        ) : null}
      </Text>
      <Text style={styles.stepInfoText}>
        距離：{step.distance}　時間：{step.duration}
      </Text>
    </TouchableOpacity>
  );

  // =============================
  // ★描画部
  // =============================
  const steps = routesInfo.steps || [];
  const idx = currentStepIdx;
  const summarySteps = extractSummary(steps);
  const filteredSteps = searchText ? filterStepsByKeyword(steps, searchText) : [];

  return (
    <View style={{ flex: 1 }}>
      {/* マップは上に固定 */}
      {loading || !region ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color="#007aff" />
      ) : (
        <MapView
          style={{ width: Dimensions.get('window').width, height: 220 }}
          region={region}
        >
          {markers[0] && <Marker coordinate={markers[0]} title="出発地" pinColor="blue" />}
          {markers[1] && <Marker coordinate={markers[1]} title="目的地" pinColor="red" />}

          {/* transitのときはできるだけ線を描画 */}
          {selectedMode === "transit" && steps.length > 0 ? (
            (() => {
              // stepごとのpolyline全部合体
              const allCoords = steps.flatMap(s => Array.isArray(s.polylineCoords) ? s.polylineCoords : []);
              if (allCoords.length > 1) {
                return (
                  <Polyline
                    coordinates={allCoords}
                    strokeWidth={5}
                    strokeColor={modeColor[selectedMode]}
                  />
                );
              } else {
                // polylineが無いときはstart/end_locationを直線でつなぐ
                const lineCoords = steps
                  .map(s => [s.start_location, s.end_location])
                  .flat()
                  .filter(Boolean)
                  .map(loc => ({ latitude: loc.lat, longitude: loc.lng }));
                if (lineCoords.length > 1) {
                  return (
                    <Polyline
                      coordinates={lineCoords}
                      strokeWidth={3}
                      strokeColor={modeColor[selectedMode]}
                      lineDashPattern={[8, 4]} // ダッシュ線など目立たせる
                    />
                  );
                }
                return null;
              }
            })()
          ) : (
            routesInfo.coords && (
              <Polyline
                coordinates={routesInfo.coords}
                strokeWidth={5}
                strokeColor={modeColor[selectedMode]}
              />
            )
          )}
        </MapView>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={70}
      >
        {/* ★交通手段選択＆切替ボタンはモード共通 */}
        <View style={{ backgroundColor: "#fff", paddingTop: 6 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modeRowScroll}>
            {TRANSPORT_MODES.map((modeObj) => (
              <TouchableOpacity
                key={modeObj.key}
                style={[
                  styles.modeChip,
                  selectedMode === modeObj.key && styles.modeChipActive
                ]}
                onPress={() => handleModeSelect(modeObj.key)}
              >
                <Text style={[
                  styles.modeIcon,
                  selectedMode === modeObj.key && { color: "#fff" }
                ]}>{modeObj.icon}</Text>
                <Text style={[
                  styles.modeLabel,
                  selectedMode === modeObj.key && { color: "#fff" }
                ]}>{modeObj.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            onPress={() => setDetailMode(detailMode === "step" ? "list" : "step")}
            style={styles.switchBtn}
          >
            <Text style={styles.switchBtnText}>
              {detailMode === "step" ? "一覧を見る" : "1つずつ表示"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ★下部分の本体：step or list */}
        {!selectedMode ? (
          <ScrollView style={{ flex: 1, backgroundColor: "#fff" }}>
            <Text style={{ color: "#888", marginTop: 12, textAlign: "center" }}>交通手段を選択してください</Text>
          </ScrollView>
        ) : detailMode === "list" ? (
          <View style={{ flex: 1, backgroundColor: "#fff", marginBottom: 18 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 17, marginBottom: 2, color: modeColor[selectedMode], marginTop: 10 }}>
              {modeLabel(selectedMode)}
            </Text>
            <Text style={styles.infoText}>距離：{routesInfo?.distance || "-"}</Text>
            <Text style={styles.infoText}>移動時間：{routesInfo?.duration || "-"}</Text>
            <Text style={styles.infoTitle}>経路詳細:</Text>
            {/* ジャンプ・検索 */}
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
              <Text style={{ marginRight: 5, fontSize: 13 }}>番号ジャンプ:</Text>
              <TextInput
                style={{
                  borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 8, width: 58,
                  height: 32, fontSize: 17, marginRight: 6, paddingVertical: 2, backgroundColor: "#fff"
                }}
                keyboardType="numeric"
                value={jumpInput}
                onChangeText={txt => setJumpInput(txt.replace(/[^0-9]/g, ''))}
                placeholder="番号"
                placeholderTextColor="#aaa"
              />
              <TouchableOpacity
                onPress={() => {
                  const num = Number(jumpInput);
                  if (num >= 1 && num <= steps.length) {
                    setCurrentStepIdx(num - 1);
                  }
                }}
                style={{
                  backgroundColor: "#007aff",
                  paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, marginRight: 10
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "bold" }}>Go</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 13, marginRight: 3 }}>キーワード:</Text>
              <TextInput
                style={{
                  borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 9,
                  width: 108, height: 32, fontSize: 15, marginRight: 4, paddingVertical: 2, backgroundColor: "#fff"
                }}
                value={searchText}
                onChangeText={txt => setSearchText(txt)}
                placeholder="検索"
                placeholderTextColor="#aaa"
                clearButtonMode="while-editing"
              />
              <TouchableOpacity
                onPress={() => setSearchText("")}
                style={{ backgroundColor: "#eee", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 }}
              >
                <Text style={{ color: "#888", fontSize: 12 }}>クリア</Text>
              </TouchableOpacity>
            </View>
            {/* サマリー・検索 */}
            <View style={{ marginBottom: 7 }}>
              <Text style={{ fontWeight: "bold", fontSize: 13, marginBottom: 2 }}>サマリー:</Text>
              <ScrollView horizontal style={{ flexDirection: "row", marginBottom: 4 }}>
                {summarySteps.map((step) => (
                  <TouchableOpacity
                    key={step.idx}
                    onPress={() => setCurrentStepIdx(step.idx)}
                    style={{
                      backgroundColor: "#f1f2f6", paddingHorizontal: 9, paddingVertical: 7,
                      marginRight: 8, borderRadius: 10, borderWidth: 1, borderColor: "#8e44ad"
                    }}
                  >
                    <Text style={{ color: "#8e44ad", fontWeight: "bold", fontSize: 13 }}>
                      {getStepIcon(step)} {step.instruction.slice(0, 13)}...
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {searchText && filteredSteps.length > 0 && (
                <View style={{ marginTop: 3 }}>
                  {filteredSteps.slice(0, 5).map((step) => (
                    <TouchableOpacity
                      key={step.idx}
                      onPress={() => setCurrentStepIdx(step.idx)}
                      style={{ backgroundColor: "#ffe7b2", borderRadius: 8, padding: 7, marginBottom: 2 }}
                    >
                      <Text style={{ color: "#ff9500" }}>{getStepIcon(step)} {step.instruction.slice(0, 16)}...</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            {/* インデックスバー */}
            {steps.length > 20 && (
            <View style={{ height: 48, marginBottom: 4 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{}}
                contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 8 }}
              >
                {Array.from({ length: Math.ceil(steps.length / 10) }, (_, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => setCurrentStepIdx(i * 10)}
                    style={{
                      paddingHorizontal: 18,
                      paddingVertical: 8,
                      backgroundColor: "#e4e9f7",
                      borderRadius: 8,
                      marginHorizontal: 5,
                      minWidth: 38, // 必要に応じて
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{
                      color: "#007aff",
                      fontWeight: "bold",
                      fontSize: 18,
                      textAlign: "center"
                    }}>
                      {i * 10 + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* FlatList本体 */}
          <FlatList
            ref={scrollRef}
            data={steps}
            scrollEnabled={true}
            keyExtractor={(_, i) => String(i)}
            initialScrollIndex={idx}
            getItemLayout={(_, i) => ({
              length: ITEM_HEIGHT,
              offset: ITEM_HEIGHT * i,
              index: i
            })}
            renderItem={({ item: step, index: i }) => renderStepItem(steps, idx, step, i)}
            onScrollToIndexFailed={() => { }}
            style={{
              minHeight: 200,
              maxHeight: steps.length > 20 ? 650 : 700, // ←インデックスバー分だけ減らす
              backgroundColor: "#fff"
            }}
            contentContainerStyle={{ paddingBottom: steps.length > 20 ? 60 : 20 }} // ←下余白
          />
        </View>
        ) : (
          // stepモード（従来通り全部ScrollViewでOK）
          <ScrollView style={{ flex: 1, backgroundColor: "#fff" }}>
            <View style={{ marginBottom: 26 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 17, marginBottom: 2, color: modeColor[selectedMode] }}>
                {modeLabel(selectedMode)}
              </Text>
              <Text style={styles.infoText}>距離：{routesInfo?.distance || "-"}</Text>
              <Text style={styles.infoText}>移動時間：{routesInfo?.duration || "-"}</Text>
              <Text style={styles.infoTitle}>経路詳細:</Text>
              {/* ↓↓ step表示部分は省略せずそのままコピペでOK ↓↓ */}
              <View style={styles.stepNavRow}>
                <TouchableOpacity
                  onPress={() => setCurrentStepIdx(Math.max(0, idx - 1))}
                  disabled={idx === 0}
                  style={[styles.navBtn, idx === 0 && { opacity: 0.5 }]}
                >
                  <Text style={styles.navBtnText}>←</Text>
                </TouchableOpacity>
                <View style={styles.currentStepCard}>
                  <Text style={styles.stepNumText}>
                    {getStepIcon(steps[idx])} {idx + 1} / {steps.length}
                  </Text>
                  <Text style={styles.stepInstrText}>
                    {steps[idx]?.instruction}
                    {steps[idx]?.travel_mode === "TRANSIT" && steps[idx]?.transit_details ? (
                      <>
                        <Text style={{ color: "#8e44ad", fontWeight: "bold" }}>
                          {` ｜${steps[idx].transit_details.line?.short_name || ""}${steps[idx].transit_details.line?.name ? `(${steps[idx].transit_details.line.name})` : ""}`}
                        </Text>
                        <Text style={{ color: "#3c40c6" }}>
                          {` ｜${steps[idx].transit_details.departure_stop?.name}→${steps[idx].transit_details.arrival_stop?.name}`}
                        </Text>
                      </>
                    ) : null}
                  </Text>
                  <Text style={styles.stepInfoText}>
                    距離：{steps[idx]?.distance}　時間：{steps[idx]?.duration}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setCurrentStepIdx(Math.min(idx + 1, steps.length - 1))}
                  disabled={idx === steps.length - 1}
                  style={[styles.navBtn, idx === steps.length - 1 && { opacity: 0.5 }]}
                >
                  <Text style={styles.navBtnText}>→</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

// --- stylesはそのままでOK ---
const styles = StyleSheet.create({
  modeRowScroll: { flexDirection: 'row', paddingHorizontal: 10, backgroundColor: "#fff" },
  modeChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: "#007aff", marginRight: 10 },
  modeChipActive: { backgroundColor: "#007aff" },
  modeIcon: { fontSize: 16, marginRight: 4, color: "#007aff" },
  modeLabel: { fontSize: 14, color: "#007aff" },
  switchBtn: {
    alignSelf: 'flex-end',
    backgroundColor: "#e4e9f7",
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 6,
    marginTop: 7,
    marginBottom: 0,
    marginRight: 5,
  },
  switchBtnText: {
    color: "#007aff",
    fontWeight: "bold",
    fontSize: 15,
  },
  infoText: { fontSize: 15, marginBottom: 2 },
  infoTitle: { fontSize: 13, fontWeight: 'bold', marginTop: 6 },
  currentStepCard: {
    backgroundColor: "#f7f9fa",
    marginHorizontal: 10,
    borderRadius: 16,
    padding: 12,
    borderLeftWidth: 6,
    borderLeftColor: "#007aff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  stepNumText: { fontSize: 21, fontWeight: "bold", color: "#007aff", marginBottom: 8 },
  stepInstrText: { fontSize: 18, fontWeight: "bold", color: "#222", textAlign: "center", marginBottom: 8 },
  stepInfoText: { fontSize: 16, color: "#555", marginTop: 2 },
  stepNavRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 12, marginBottom: 20 },
  navBtn: { padding: 12, backgroundColor: "#f1f2f6", borderRadius: 20 },
  navBtnText: { fontSize: 32, fontWeight: "bold", color: "#007aff" },
});

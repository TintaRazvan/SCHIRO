
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View, Linking } from "react-native";
import { getData } from "../api";

export default function ResortDetailsScreen({ resort, onBack }: any) {
  const [slopes, setSlopes] = useState<any[]>([]);
  const [lifts, setLifts] = useState<any[]>([]);
  const [webcams, setWebcams] = useState<any[]>([]);
  const [tab, setTab] = useState("slopes");

  useEffect(() => {
    getData(`/slopes/resort/${resort.id}`).then(setSlopes).catch(console.log);
    getData(`/lifts/resort/${resort.id}`).then(setLifts).catch(console.log);
    getData(`/webcams/resort/${resort.id}`).then(setWebcams).catch(console.log);
  }, [resort.id]);

  const items = tab === "slopes" ? slopes : lifts;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#101b20", padding: 20 }}>
      <Text onPress={onBack} style={{ color: "#f28c28", marginBottom: 20 }}>
        ‹ Înapoi la stațiuni
      </Text>

      <Text style={{ color: "white", fontSize: 27, fontWeight: "bold" }}>
        {resort.name || resort.resortName}
      </Text>

      <Text style={{ color: "#999", marginTop: 5 }}>
        {resort.location || resort.city || "România"}
      </Text>

      <View style={{ flexDirection: "row", marginVertical: 25 }}>
        {[
          ["slopes", "Pârtii"],
          ["lifts", "Instalații"],
          ["webcams", "Webcam"],
        ].map(([value, label]) => (
          <TouchableOpacity
            key={value}
            onPress={() => setTab(value)}
            style={{
              padding: 12,
              backgroundColor: tab === value ? "#f28c28" : "#1b292f",
              borderRadius: 8,
              marginRight: 7,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold" }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === "webcams" ? (
        webcams.map((webcam, index) => (
          <TouchableOpacity
            key={webcam.id || index}
            onPress={() => {
              const url = webcam.url || webcam.embedUrl || webcam.webcamUrl;
              if (url) Linking.openURL(url);
            }}
            style={styles.card}
          >
            <Text style={{ color: "#f28c28" }}>
              📹 {webcam.name || webcam.title || "Deschide webcam"}
            </Text>
          </TouchableOpacity>
        ))
      ) : (
        items.map((item, index) => (
          <View key={item.id || index} style={styles.card}>
            <Text style={{ color: "white", fontWeight: "bold" }}>
              {item.name || item.slopeName || item.liftName || "Element"}
            </Text>
            <Text style={{ color: "#f28c28", marginTop: 5 }}>
              {item.currentStatus?.status || item.currentStatus || item.status || "UNKNOWN"}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = {
  card: {
    backgroundColor: "#1b292f",
    padding: 15,
    borderRadius: 9,
    marginBottom: 9,
  },
};

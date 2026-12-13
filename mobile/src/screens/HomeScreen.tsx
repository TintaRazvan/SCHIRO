
import { useEffect, useState } from "react";
import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { getData } from "../api";
import ResortCard from "../components/ResortCard";

export default function HomeScreen({ onExplore, onSelect, onOpenAI }: any) {
  const [summary, setSummary] = useState<any>(null);
  const [resorts, setResorts] = useState<any[]>([]);

  useEffect(() => {
    getData("/dashboard/summary").then(setSummary).catch(console.log);
    getData("/resorts").then(setResorts).catch(console.log);
  }, []);

  const stats = [
    ["Stațiuni", summary?.totalResorts],
    ["Monitorizate", summary?.monitoredResorts],
    ["Pârtii deschise", summary?.openSlopes],
    ["Instalații active", summary?.activeLifts],
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#101b20", padding: 20 }}>
      <Text style={{ color: "#f28c28", fontWeight: "bold" }}>
        YOUR WINTER STARTS HERE
      </Text>

      <Text style={{ color: "white", fontSize: 32, fontWeight: "bold", marginTop: 15 }}>
        Descoperă munții României.
      </Text>

      <TouchableOpacity onPress={onExplore} style={styles.button}>
        <Text style={{ color: "#101b20", fontWeight: "bold" }}>
          Explorează stațiunile →
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onOpenAI} style={styles.aiButton}>
        <Text style={styles.aiTitle}>✦ Asistentul SCHIRO</Text>
        <Text style={styles.aiDescription}>
          Ai întrebări despre pârtii, stațiuni sau tarife? Întreabă asistentul AI.
        </Text>
        <Text style={styles.aiAction}>Discută cu AI-ul →</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Condiții în România</Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {stats.map(([label, value]) => (
          <View key={label} style={styles.stat}>
            <Text style={{ color: "#f28c28", fontSize: 25, fontWeight: "bold" }}>
              {value ?? "—"}
            </Text>
            <Text style={{ color: "white" }}>{label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.title}>Stațiuni populare</Text>

      {resorts.slice(0, 5).map((resort) => (
        <ResortCard
          key={resort.id}
          resort={resort}
          onPress={() => onSelect(resort)}
        />
      ))}
    </ScrollView>
  );
}

const styles = {
  button: {
    backgroundColor: "#f28c28",
    padding: 16,
    borderRadius: 9,
    alignSelf: "flex-start" as const,
    marginTop: 22,
  },
  aiButton: {
    backgroundColor: "#1b292f",
    borderWidth: 1,
    borderColor: "#f28c28",
    padding: 18,
    borderRadius: 12,
    marginTop: 18,
  },
  aiTitle: {
    color: "#f28c28",
    fontSize: 20,
    fontWeight: "bold" as const,
  },
  aiDescription: {
    color: "white",
    fontSize: 14,
    marginTop: 10,
    lineHeight: 21,
  },
  aiAction: {
    color: "#f28c28",
    fontWeight: "bold" as const,
    marginTop: 14,
  },
  title: {
    color: "white",
    fontSize: 21,
    fontWeight: "bold" as const,
    marginTop: 30,
    marginBottom: 12,
  },
  stat: {
    backgroundColor: "#1b292f",
    width: "48%" as const,
    padding: 16,
    margin: "1%" as const,
    borderRadius: 10,
  },
};

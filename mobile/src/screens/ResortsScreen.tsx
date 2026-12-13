
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput } from "react-native";
import { getData } from "../api";
import ResortCard from "../components/ResortCard";

export default function ResortsScreen({ onBack, onSelect }: any) {
  const [resorts, setResorts] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getData("/resorts").then(setResorts).catch(console.log);
  }, []);

  const filtered = resorts.filter((resort) =>
    `${resort.name || resort.resortName} ${resort.location || ""} ${resort.city || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#101b20", padding: 20 }}>
      <Text onPress={onBack} style={{ color: "#f28c28", marginBottom: 20 }}>
        ‹ Înapoi
      </Text>

      <Text style={{ color: "white", fontSize: 28, fontWeight: "bold" }}>
        Stațiuni
      </Text>

      <TextInput
        placeholder="Caută o stațiune..."
        placeholderTextColor="#999"
        value={search}
        onChangeText={setSearch}
        style={{
          backgroundColor: "#1b292f",
          color: "white",
          padding: 15,
          borderRadius: 10,
          marginVertical: 20,
        }}
      />

      <Text style={{ color: "#999", marginBottom: 10 }}>
        {filtered.length} stațiuni găsite
      </Text>

      {filtered.map((resort) => (
        <ResortCard
          key={resort.id}
          resort={resort}
          onPress={() => onSelect(resort)}
        />
      ))}
    </ScrollView>
  );
}


import { Text, TouchableOpacity, View } from "react-native";

type Props = {
  resort: any;
  onPress: () => void;
};

export default function ResortCard({ resort, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} style={{
      backgroundColor: "#1b292f",
      padding: 16,
      marginVertical: 6,
      borderRadius: 10,
      flexDirection: "row",
      alignItems: "center",
    }}>
      <Text style={{ fontSize: 28 }}>🏔️</Text>

      <View style={{ marginLeft: 14, flex: 1 }}>
        <Text style={{ color: "white", fontWeight: "bold", fontSize: 16 }}>
          {resort.name || resort.resortName}
        </Text>
        <Text style={{ color: "#9ba8ac", marginTop: 4 }}>
          {resort.location || resort.city || "România"}
        </Text>
      </View>

      <Text style={{ color: "#f28c28", fontSize: 24 }}>›</Text>
    </TouchableOpacity>
  );
}

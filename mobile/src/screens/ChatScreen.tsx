
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { askAI } from "../api";

export default function ChatScreen({ onBack }: any) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<any[]>([
    {
      role: "ai",
      text: "Salut! Sunt asistentul SCHIRO. Te pot ajuta cu informații despre stațiuni, pârtii și tarife. Ce dorești să afli?",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const currentQuestion = question.trim();

    if (!currentQuestion || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: currentQuestion },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const answer = await askAI(currentQuestion);

      setMessages((prev) => [
        ...prev,
        { role: "ai", text: answer },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Nu am putut contacta serverul. Verifică dacă backendul SCHIRO este pornit.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#101b20" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ padding: 18, borderBottomWidth: 1, borderColor: "#26363d" }}>
        <TouchableOpacity onPress={onBack}>
          <Text style={{ color: "#f28c28", fontSize: 16 }}>← Înapoi</Text>
        </TouchableOpacity>

        <Text style={{ color: "white", fontSize: 24, fontWeight: "bold", marginTop: 15 }}>
          Asistentul SCHIRO
        </Text>

        <Text style={{ color: "#9baeb5", marginTop: 5 }}>
          Întreabă despre stațiuni, pârtii și tarife.
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((message, index) => (
          <View
            key={index}
            style={{
              alignSelf: message.role === "user" ? "flex-end" : "flex-start",
              backgroundColor: message.role === "user" ? "#f28c28" : "#1b292f",
              padding: 13,
              borderRadius: 12,
              marginBottom: 12,
              maxWidth: "88%",
            }}
          >
            <Text
              style={{
                color: message.role === "user" ? "#101b20" : "white",
                fontSize: 15,
                lineHeight: 22,
              }}
            >
              {message.text}
            </Text>
          </View>
        ))}

        {loading && (
          <View style={{ alignSelf: "flex-start", padding: 12 }}>
            <ActivityIndicator color="#f28c28" />
            <Text style={{ color: "#9baeb5", marginTop: 6 }}>
              SCHIRO răspunde...
            </Text>
          </View>
        )}
      </ScrollView>

      <View
        style={{
          flexDirection: "row",
          padding: 12,
          borderTopWidth: 1,
          borderColor: "#26363d",
          alignItems: "center",
        }}
      >
        <TextInput
          value={question}
          onChangeText={setQuestion}
          placeholder="Scrie o întrebare..."
          placeholderTextColor="#82939a"
          multiline
          style={{
            flex: 1,
            backgroundColor: "#1b292f",
            color: "white",
            padding: 13,
            borderRadius: 10,
            maxHeight: 100,
          }}
        />

        <TouchableOpacity
          onPress={sendMessage}
          disabled={loading || !question.trim()}
          style={{
            backgroundColor: loading || !question.trim() ? "#805d3c" : "#f28c28",
            padding: 14,
            borderRadius: 10,
            marginLeft: 8,
          }}
        >
          <Text style={{ color: "#101b20", fontWeight: "bold" }}>
            Trimite
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

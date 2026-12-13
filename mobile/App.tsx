
import { useState } from "react";
import { SafeAreaView, StatusBar } from "react-native";

import HomeScreen from "./src/screens/HomeScreen";
import ResortsScreen from "./src/screens/ResortsScreen";
import ResortDetailsScreen from "./src/screens/ResortDetailsScreen";
import ChatScreen from "./src/screens/ChatScreen";

export default function App() {
  const [page, setPage] = useState("home");
  const [resort, setResort] = useState<any>(null);

  const selectResort = (item: any) => {
    setResort(item);
    setPage("details");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101b20" }}>
      <StatusBar barStyle="light-content" />

      {page === "home" && (
        <HomeScreen
          onExplore={() => setPage("resorts")}
          onSelect={selectResort}
          onOpenAI={() => setPage("chat")}
        />
      )}

      {page === "resorts" && (
        <ResortsScreen
          onBack={() => setPage("home")}
          onSelect={selectResort}
        />
      )}

      {page === "details" && resort && (
        <ResortDetailsScreen
          resort={resort}
          onBack={() => setPage("resorts")}
        />
      )}

      {page === "chat" && (
        <ChatScreen onBack={() => setPage("home")} />
      )}
    </SafeAreaView>
  );
}


export const API_URL = "http://192.168.1.106:8080/api";

export async function getData(endpoint: string) {
  const response = await fetch(`${API_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`Eroare HTTP: ${response.status}`);
  }

  return response.json();
}
export async function askAI(question: string): Promise<string> {
  const response = await fetch(`${API_URL}/ai/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question }),
  });

  if (!response.ok) {
    throw new Error(`Eroare HTTP: ${response.status}`);
  }

  const data = await response.json();
  return data.answer;
}


export interface Slope {
  id: number;
  name: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "VERY_HARD";
  lengthKm: number;
  status: "OPEN" | "CLOSED" | "MAINTENANCE";
  description?: string;
}

export interface Lift {
  id: number;
  name: string;
  type: "CHAIRLIFT" | "SKILIFT" | "GONDOLA" | "CABLE_CAR";
  capacity: number;
  lengthKm: number;
  status: "OPEN" | "CLOSED" | "MAINTENANCE";
  description?: string;
}

export interface ResortDetails {
  description: string;
  webcams: string[];
}

export const resortDetails: Record<string, ResortDetails> = {
  straja: {
    description:
      "Straja este o destinație montană din județul Hunedoara, apreciată pentru domeniul schiabil și peisajele sale montane.",
    webcams: [],
  },
};

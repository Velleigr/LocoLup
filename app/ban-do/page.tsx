import { connection } from "next/server";
import JourneyShell from "@/app/components/journey-shell";
import { getJourneyContent } from "@/lib/journeys";
import MapExperience from "./map-experience";
import "./map.css";
export const instant = false;
export const metadata = {title:"Bản đồ vùng miền | LÔ CỒ LÚP"};
export default async function MapPage(){
  // Cây render có hiệu ứng (motion) đọc thời gian khi SSR -> render tại request.
  await connection();
  return <JourneyShell><MapExperience content={getJourneyContent()}/></JourneyShell>;
}

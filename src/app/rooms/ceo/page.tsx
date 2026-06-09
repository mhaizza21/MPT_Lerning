"use client";

import RoomTemplate from "@/components/RoomTemplate";
import { initialAgents, initialRooms } from "@/data/mockData";

export default function CEORoomPage() {
  const room = initialRooms.find((r) => r.id === "ceo")!;
  const departmentAgents = initialAgents.filter((agent) =>
    room.assignedAgentIds.includes(agent.id)
  );

  return (
    <RoomTemplate
      roomId={room.id}
      roomTitle={room.name}
      roomDescription={room.description}
      departmentAgents={departmentAgents}
    />
  );
}

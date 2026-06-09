export interface Agent {
  id: number;
  name: string;
  role: string;
  status: 'online' | 'working' | 'idle' | 'error';
  currentTask: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  avatar: string;
  assignedRoom: string;
  position: {
    x: number;
    y: number;
  };
  targetLocation: 'desk' | 'coffee' | 'server' | 'core' | 'meeting' | 'idle';
  bubbleText: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  assignedAgentIds: number[];
  landmarks: {
    [key: string]: { name: string; x: number; y: number };
  };
}

export interface LogEntry {
  id: string;
  timestamp: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

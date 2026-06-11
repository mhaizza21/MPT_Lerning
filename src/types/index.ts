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
  targetLocation: 'desk' | 'desk_strategy' | 'desk_marketing' | 'desk_sales' | 'desk_finance' | 'desk_ops' | 'coffee' | 'server' | 'core' | 'meeting' | 'rest' | 'idle';
  bubbleText: string;
  lifeState?: 'working' | 'walking' | 'coffee' | 'chatting' | 'meeting' | 'analyzing' | 'resting' | 'sleeping' | 'idle';
  energy?: number;
  focus?: number;
  progress?: number;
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

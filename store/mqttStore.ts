import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type MqttConnection = {
  id: string;
  name: string;
  host: string;
  port: number;
  path: string;
  useSSL: boolean;
};

export type TopicMessage = {
  topic: string;
  payload: string;
  type: 'text' | 'json' | 'binary';
  timestamp: number;
  retained?: boolean;
  outgoing?: boolean;
};

type Store = {
  // connections
  connections: MqttConnection[];
  activeConnection?: MqttConnection;

  // status
  isConnected: boolean;

  // data
  topics: Record<string, string[]>; // connectionId -> topics[]
  messages: Record<string, TopicMessage[]>; // topic -> messages[]

  // actions
  addConnection: (c: MqttConnection) => void;
  updateConnection: (conn: MqttConnection) => void;
  removeConnection: (id: string) => void;
  setActiveConnection: (c?: MqttConnection) => void;
  setConnected: (v: boolean) => void;
  addTopic: (connectionId: string, topic: string) => void;
  addMessage: (topic: string, msg: TopicMessage) => void;
  loadMessages: () => Promise<void>;
};

export const useStore = create<Store>((set, get) => ({
  connections: [],
  activeConnection: undefined,
  isConnected: false,
  topics: {},
  messages: {},

  addConnection: (c) =>
    set((state) => ({
      connections: [...state.connections, c],
    })),

  removeConnection: (id) =>
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== id),
    })),

  updateConnection: (updated: MqttConnection) =>
    set((state) => ({
      connections: state.connections.map((c) =>
        c.id === updated.id ? updated : c
      ),
    })),

  setActiveConnection: (c) => set({ activeConnection: c }),
  setConnected: (v) => set({ isConnected: v }),

  addTopic: (connectionId, topic) =>
    set((state) => ({
      topics: {
        ...state.topics,
        [connectionId]: Array.from(
          new Set([...(state.topics[connectionId] || []), topic])
        ),
      },
    })),

addMessage: (topic, msg) => {
  // 1️⃣ Update state immediately
  useStore.setState((state) => {
    const old = state.messages[topic] || [];
    const updated = [...old, msg];
    return { messages: { ...state.messages, [topic]: updated } };
  });

  // 2️⃣ Save updated state to AsyncStorage after state is applied
  setTimeout(async () => {
    try {
      const messages = useStore.getState().messages;
      await AsyncStorage.setItem('MQTT_MESSAGES', JSON.stringify(messages));
    } catch (e) {
      console.error('Failed to save messages', e);
    }
  }, 0);
},

  loadMessages: async () => {
    try {
      const data = await AsyncStorage.getItem('MQTT_MESSAGES');
      if (data) set({ messages: JSON.parse(data) });
    } catch (e) {
      console.error('Failed to load messages', e);
    }
  },
}));

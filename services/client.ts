import { Client, Message } from 'paho-mqtt';
import { TopicMessage, useStore } from '../store/mqttStore';

let client: any = null;
let isConnected = false;

/**
 * Connects to the active MQTT broker
 */
export const connectToBroker = () => {
  const { activeConnection, setConnected, addMessage } = useStore.getState();
  if (!activeConnection) return;

  if (client && isConnected) {
    client.disconnect();
    client = null;
    isConnected = false;
  }

  client = new Client(
    activeConnection.host,
    activeConnection.port,
    activeConnection.path,
    `expo_${Math.random()}`
  );

  client.onConnectionLost = (responseObject) => {
    console.log('Connection lost', responseObject?.errorMessage);
    setConnected(false);
    isConnected = false;
  };

  client.onMessageArrived = (msg) => {
    let payloadType: 'text' | 'json' | 'binary' = 'text';
    let payload = msg.payloadString;

    try {
      JSON.parse(msg.payloadString);
      payloadType = 'json';
    } catch {}

    const message: TopicMessage = {
      topic: msg.destinationName,
      payload,
      type: payloadType,
      timestamp: Date.now(),
      retained: msg.retained,
      outgoing: false,
    };

    addMessage(msg.destinationName, message);
  };

  client.connect({
    useSSL: activeConnection.useSSL,
    reconnect: true,
    onSuccess: () => {
      console.log('Connected to broker');
      setConnected(true);
      isConnected = true;
    },
    onFailure: (error) => {
      console.log('Failed to connect', error);
      setConnected(false);
      isConnected = false;
    },
  });
};

/**
 * Disconnects from the MQTT broker safely
 */
export const disconnect = () => {
  if (client && isConnected) {
    client.disconnect();
    client = null;
    isConnected = false;
  }
  useStore.getState().setConnected(false);
};

/**
 * Subscribe to a topic
 */
export const subscribeTopic = (topic: string) => {
  if (!client || !isConnected) return;
  client.subscribe(topic);
};

/**
 * Publish a message to a topic with options
 */
export const publishMessage = (
  topic: string,
  payload: string,
  options?: { type?: 'text' | 'json' | 'binary'; retained?: boolean }
) => {
  if (!client || !isConnected) return;

  const message = new Message(payload);
  message.destinationName = topic;
  message.retained = options?.retained ?? false;
  client.send(message);

  // Store outgoing message
  const msg: TopicMessage = {
    topic,
    payload,
    type: options?.type ?? 'text',
    timestamp: Date.now(),
    retained: options?.retained ?? false,
    outgoing: true,
  };
  useStore.getState().addMessage(topic, msg);
};

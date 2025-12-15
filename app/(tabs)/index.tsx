import { MaterialIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import uuid from 'react-native-uuid';

import { colors, ui } from '@/components/ui/ui';
import { connectToBroker, disconnect } from '@/services/client';
import { useStore } from '@/store/mqttStore';

/* =========================
   Connection presets
========================= */
type ConnectionPreset = {
  id: string;
  label: string;
  defaults: {
    name: string;
    host: string;
    port: string;
    path: string;
    useSSL: boolean;
  };
};

type MqttConnection = {
  id: string;
  name: string;
  host: string;
  port: number;
  path: string;
  useSSL: boolean;
};

const PRESETS: ConnectionPreset[] = [
  {
    id: 'manual',
    label: 'Manual',
    defaults: {
      name: '',
      host: '',
      port: '1883',
      path: '/mqtt',
      useSSL: false,
    },
  },
  {
    id: 'mosquitto',
    label: 'Mosquitto (Local)',
    defaults: {
      name: 'Mosquitto Local',
      host: '192.168.1.10', // Example local host
      port: '1883',
      path: '/mqtt',
      useSSL: false,
    },
  },
  {
    id: 'homeassistant',
    label: 'Home Assistant',
    defaults: {
      name: 'Home Assistant',
      host: '192.168.1.20', // Example local host
      port: '1883',
      path: '/mqtt',
      useSSL: false,
    },
  },
  {
    id: 'tasmota',
    label: 'Tasmota',
    defaults: {
      name: 'Tasmota',
      host: '', // user provides
      port: '1883',
      path: '/mqtt',
      useSSL: false,
    },
  },
  {
    id: 'esphome',
    label: 'ESPHome',
    defaults: {
      name: 'ESPHome',
      host: '', // user provides
      port: '1883',
      path: '/mqtt',
      useSSL: false,
    },
  },
  {
    id: 'emqx',
    label: 'EMQX Cloud',
    defaults: {
      name: 'EMQX Cloud',
      host: 'broker.emqx.io', // example cloud host
      port: '8883',
      path: '/mqtt',
      useSSL: true,
    },
  },
];

export default function ConnectionsScreen() {
  const {
    connections,
    addConnection,
    setActiveConnection,
    activeConnection,
    isConnected,
    removeConnection,
    updateConnection,
  } = useStore();

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectingPreset, setSelectingPreset] = useState(false);

  const [form, setForm] = useState({
    id: '',
    name: '',
    host: '',
    port: '1883',
    path: '/mqtt',
    useSSL: false,
  });

  const isFormValid = form.name.trim() !== '' && form.host.trim() !== '';

  const filteredConnections = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return connections;
    return connections.filter((c) =>
      c.name.toLowerCase().includes(query)
    );
  }, [search, connections]);

  const handleSave = (connectAfterSave = false, save = true) => {
    if (!isFormValid) return;

    const connectionData = {
      id: form.id || uuid.v4().toString(),
      name: form.name,
      host: form.host,
      port: Number(form.port),
      path: form.path,
      useSSL: form.useSSL,
    };

    if (save) {
      form.id ? updateConnection(connectionData) : addConnection(connectionData);
    }

    setShowForm(false);
    setSelectingPreset(false);
    setForm({ id: '', name: '', host: '', port: '1883', path: '/mqtt', useSSL: false });

    if (connectAfterSave) {
      setActiveConnection(connectionData);
      connectToBroker();
    }
  };

  const handleEdit = (item: MqttConnection) => {
    setForm({
      id: item.id,
      name: item.name,
      host: item.host,
      port: String(item.port),
      path: item.path,
      useSSL: item.useSSL,
    });
    setShowForm(true);
  };

  const handleDelete = (item: MqttConnection) => {
    if (activeConnection?.id === item.id) disconnect();
    removeConnection(item.id);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ui.screen.backgroundColor }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={filteredConnections}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingBottom: 32 }}
          ListHeaderComponent={
            <>
              <Text style={ui.title}>
                Connection Status {isConnected ? '🟢' : '🔴'}
              </Text>

              <TextInput
                style={{ ...ui.input, marginVertical: 8 }}
                placeholder="Search connections..."
                placeholderTextColor={colors.muted}
                value={search}
                onChangeText={setSearch}
              />

              {/* Add connection */}
              <Pressable
                style={ui.card}
                onPress={() => {
                  setSelectingPreset(true);
                  setShowForm(false);
                }}
              >
                <Text style={ui.text}>➕ Add New Connection</Text>
              </Pressable>

              {/* Preset selector */}
              {selectingPreset && (
                <View style={ui.card}>
                  <Text style={[ui.text, { marginBottom: 8 }]}>
                    Choose connection type
                  </Text>

                  {PRESETS.map((preset) => (
                    <Pressable
                      key={preset.id}
                      style={[ui.button, { marginBottom: 6 }]}
                      onPress={() => {
                        setForm({
                          id: '',
                          name: preset.defaults.name,
                          host: preset.defaults.host, // 👈 host prefilled if known
                          port: preset.defaults.port,
                          path: preset.defaults.path,
                          useSSL: preset.defaults.useSSL,
                        });
                        setSelectingPreset(false);
                        setShowForm(true);
                      }}
                    >
                      <Text style={ui.buttonText}>{preset.label}</Text>
                    </Pressable>
                  ))}

                  <Pressable
                    style={[ui.button, { backgroundColor: '#777' }]}
                    onPress={() => setSelectingPreset(false)}
                  >
                    <Text style={ui.buttonText}>Cancel</Text>
                  </Pressable>
                </View>
              )}

              {/* Connection form */}
              {showForm && (
                <View style={ui.card}>
                  <TextInput
                    style={ui.input}
                    placeholder="Name"
                    placeholderTextColor={colors.muted}
                    value={form.name}
                    onChangeText={(v) => setForm({ ...form, name: v })}
                  />
                  <TextInput
                    style={ui.input}
                    placeholder="Host"
                    placeholderTextColor={colors.muted}
                    value={form.host}
                    onChangeText={(v) => setForm({ ...form, host: v })}
                  />
                  <TextInput
                    style={ui.input}
                    placeholder="Port"
                    placeholderTextColor={colors.muted}
                    keyboardType="numeric"
                    value={form.port}
                    onChangeText={(v) => setForm({ ...form, port: v })}
                  />
                  <TextInput
                    style={ui.input}
                    placeholder="Path"
                    placeholderTextColor={colors.muted}
                    value={form.path}
                    onChangeText={(v) => setForm({ ...form, path: v })}
                  />

                  <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                    <Switch
                      value={form.useSSL}
                      onValueChange={(v) => setForm({ ...form, useSSL: v })}
                    />
                    <Text style={{ color: colors.text, marginLeft: 8 }}>
                      Use SSL (wss)
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Pressable
                      style={[ui.button, { opacity: isFormValid ? 1 : 0.5 }]}
                      disabled={!isFormValid}
                      onPress={() => handleSave(false, true)}
                    >
                      <Text style={ui.buttonText}>Save</Text>
                    </Pressable>

                    <Pressable
                      style={[ui.button, { opacity: isFormValid ? 1 : 0.5 }]}
                      disabled={!isFormValid}
                      onPress={() => handleSave(true, true)}
                    >
                      <Text style={ui.buttonText}>Save & Connect</Text>
                    </Pressable>

                    <Pressable
                      style={[ui.button, { opacity: isFormValid ? 1 : 0.5 }]}
                      disabled={!isFormValid}
                      onPress={() => handleSave(true, false)}
                    >
                      <Text style={ui.buttonText}>Connect</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </>
          }
          renderItem={({ item }) => (
            <Pressable
              style={{
                ...ui.card,
                borderColor: activeConnection?.id === item.id ? 'green' : colors.border,
                borderWidth: 2,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onPress={() => {
                setActiveConnection(item);
                connectToBroker();
              }}
            >
              <View>
                <Text style={ui.text}>{item.name}</Text>
                <Text style={ui.muted}>
                  {item.host}:{item.port}
                </Text>
              </View>

              <View style={{ flexDirection: 'row' }}>
                <Pressable onPress={() => handleEdit(item)} style={{ marginRight: 12 }}>
                  <MaterialIcons name="edit" size={24} color="blue" />
                </Pressable>
                <Pressable onPress={() => handleDelete(item)}>
                  <MaterialIcons name="delete" size={24} color="red" />
                </Pressable>
              </View>
            </Pressable>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

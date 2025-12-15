import { colors, ui } from '@/components/ui/ui';
import { subscribeTopic } from '@/services/client';
import { useStore } from '@/store/mqttStore';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TopicsScreen() {
  const router = useRouter();
  const { activeConnection, topics, addTopic, isConnected } = useStore();
  const [topic, setTopic] = useState('');

  if (!activeConnection) {
    return (
      <View style={ui.screen}>
        <Text style={ui.text}>No active connection</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ui.screen.backgroundColor }}>
    <View style={ui.screen}>
      <Text style={ui.title}>Topics {isConnected ? '🟢' : '🔴'}</Text>

      <View style={[ui.card, { flexDirection: 'row', alignItems: 'center' }]}>
        <TextInput
          style={[ui.input, { flex: 1, marginBottom: 0 }]}
          placeholder="topic/name"
          placeholderTextColor={colors.muted}
          value={topic}
          onChangeText={setTopic}
        />
        <Pressable
          style={[ui.button, { flex: 0, marginLeft: 8, paddingHorizontal: 16 }]}
          onPress={() => {
            if (!topic) return;
            subscribeTopic(topic);
            addTopic(activeConnection.id, topic);
            setTopic('');
          }}
        >
          <Text style={ui.buttonText}>Subscribe</Text>
        </Pressable>
      </View>

      <FlatList
        data={topics[activeConnection.id] || []}
        keyExtractor={(t) => t}
        renderItem={({ item }) => (
          <Pressable
            style={ui.card}
            onPress={() =>
              router.push({ pathname: '/messages', params: { topic: item } })
            }
          >
            <Text style={ui.text}>{item}</Text>
          </Pressable>
        )}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
    </View>
    </SafeAreaView>
  );
}

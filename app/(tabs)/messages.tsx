import { colors, ui } from '@/components/ui/ui';
import { publishMessage } from '@/services/client';
import { useStore } from '@/store/mqttStore';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';

const EMPTY: any[] = [];

export default function MessagesScreen() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const [payload, setPayload] = useState('');
  const [type, setType] = useState<'text' | 'json' | 'binary'>('text');
  const [retained, setRetained] = useState(false);

  const flatRef = useRef<FlatList>(null);
  const messages = useStore((s) => (topic ? s.messages[topic] : undefined)) ?? EMPTY;

  useEffect(() => {
    flatRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  if (!topic) {
    return (
      <View style={ui.screen}>
        <Text style={ui.text}>No topic selected</Text>
      </View>
    );
  }

  const renderItem = ({ item }: any) => {
    const style = item.outgoing ? ui.bubbleOutgoing : ui.bubbleIncoming;
    return (
      <View style={style}>
        <Text style={ui.bubbleText}>{item.payload}</Text>
        <Text style={ui.bubbleTime}>
          {new Date(item.timestamp).toLocaleTimeString()}
          {item.retained ? ' (retained)' : ''}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ui.screen.backgroundColor }}>
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: ui.screen.backgroundColor }}
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
      enableOnAndroid={true}
      extraScrollHeight={0}
      keyboardOpeningTime={0}
    >
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
      />

      <View
        style={{
          padding: 16,
          backgroundColor: ui.card.backgroundColor,
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
        }}
      >
        {/* Message input */}
        <TextInput
          style={[ui.input, { height: 60 }]}
          multiline
          value={payload}
          onChangeText={setPayload}
          placeholder="Message"
          placeholderTextColor={colors.muted}
        />

        {/* Message type selection */}
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          <Pressable
            style={[
              ui.button,
              { flex: 1, marginRight: 4, backgroundColor: type === 'text' ? '#2196F3' : ui.button.backgroundColor },
            ]}
            onPress={() => setType('text')}
          >
            <Text style={ui.buttonText}>Text</Text>
          </Pressable>
          <Pressable
            style={[
              ui.button,
              { flex: 1, marginRight: 4, backgroundColor: type === 'json' ? '#2196F3' : ui.button.backgroundColor },
            ]}
            onPress={() => setType('json')}
          >
            <Text style={ui.buttonText}>JSON</Text>
          </Pressable>
          <Pressable
            style={[
              ui.button,
              { flex: 1, backgroundColor: type === 'binary' ? '#2196F3' : ui.button.backgroundColor },
            ]}
            onPress={() => setType('binary')}
          >
            <Text style={ui.buttonText}>Binary</Text>
          </Pressable>
        </View>

        {/* Retained toggle */}
        <Pressable
          style={[ui.button, { marginTop: 8, backgroundColor: retained ? '#4CAF50' : ui.button.backgroundColor }]}
          onPress={() => setRetained(!retained)}
        >
          <Text style={ui.buttonText}>{retained ? 'Retained ON' : 'Retained OFF'}</Text>
        </Pressable>

        {/* Publish button */}
        <Pressable
          style={[
            ui.button,
            {
              marginTop: 8,
              backgroundColor: payload.trim() === '' ? '#ccc' : ui.button.backgroundColor,
            },
          ]}
          disabled={payload.trim() === ''}
          onPress={() => {
            publishMessage(topic, payload, { type, retained });
            setPayload('');
          }}
        >
          <Text style={ui.buttonText}>Publish</Text>
        </Pressable>
      </View>
    </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

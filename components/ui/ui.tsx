import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#0f172a',
  card: '#1e293b',
  border: '#334155',
  text: '#e5e7eb',
  muted: '#94a3b8',
  primary: '#38bdf8',
  success: '#22c55e',
  danger: '#ef4444',
  bubbleIncoming: '#334155',
  bubbleOutgoing: '#0ea5e9',
};

export const ui = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  text: {
    color: colors.text,
  },
  muted: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    color: colors.text,
    marginBottom: 8,
    backgroundColor: colors.card,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#020617',
    fontWeight: '600',
  },
  bubbleIncoming: {
    backgroundColor: colors.bubbleIncoming,
    alignSelf: 'flex-start',
    borderRadius: 16,
    padding: 12,
    marginVertical: 4,
    maxWidth: '75%',
  },
  bubbleOutgoing: {
    backgroundColor: colors.bubbleOutgoing,
    alignSelf: 'flex-end',
    borderRadius: 16,
    padding: 12,
    marginVertical: 4,
    maxWidth: '75%',
  },
  bubbleText: {
    color: colors.text,
  },
  bubbleTime: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
    alignSelf: 'flex-end',
  },
});

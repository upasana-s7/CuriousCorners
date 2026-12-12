import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const palette = {
  paper: '#F1E8D8', sheet: '#FBF6EC', ink: '#3D2B20', walnut: '#65432F',
  cinnamon: '#A75D3E', olive: '#747858', muted: '#897660', rule: '#D8C9B4',
};

type CommonProps = {
  authAvailable?: boolean;
  onBack: () => void;
  onOpenRegistration?: () => void;
  onOpenLogin?: () => void;
  onLogin?: (email: string, password: string) => Promise<void>;
  onRegister?: (fullName: string, email: string, password: string) => Promise<void>;
  onResetPassword?: (email: string) => Promise<void>;
};

function errorMessage(error: unknown, action: 'login' | 'registration' | 'reset') {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code.includes('network-request-failed') || code.includes('unavailable')) return 'A connection is needed to reach CuriousCorners. Please try again when you are online.';
  if (code.includes('email-already-in-use')) return 'There is already an account with this email. Try signing in instead.';
  if (code.includes('weak-password')) return 'Choose a longer password with at least 8 characters.';
  if (code.includes('invalid-email')) return 'That email address does not look right. Check it and try again.';
  if (code.includes('user-not-found') || code.includes('wrong-password') || code.includes('invalid-credential')) return 'That email and password combination was not recognized.';
  if (code.includes('too-many-requests')) return 'There have been several attempts. Please wait a little before trying again.';
  if (code.includes('permission-denied')) return action === 'registration'
    ? 'Your account was created, but its profile could not be saved. Check the Firestore rules and try signing in again.'
    : 'Your account was reached, but its profile could not be loaded. Please try again.';
  if (code.includes('operation-not-allowed')) return 'Email and password sign-in is not enabled for this Firebase project yet.';
  return action === 'reset' ? 'The password reset email could not be sent. Check the address and try again.' : 'We could not complete that request. Please try again.';
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function AuthFrame({ children, kicker, title, subtitle, onBack }: { children: React.ReactNode; kicker: string; title: string; subtitle: string; onBack: () => void }) {
  return (
    <KeyboardAvoidingView style={styles.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.frameContent}>
        <Pressable accessibilityRole="button" accessibilityLabel="Return to CuriousCorners" onPress={onBack} style={styles.back}><Text style={styles.backText}>←  BACK TO YOUR JOURNAL</Text></Pressable>
        <View style={styles.brandStamp}><Text style={styles.brandInitial}>C</Text><Text style={styles.brandName}>CURIOUSCORNERS</Text><Text style={styles.brandSub}>A CITY EXPLORATION JOURNAL</Text></View>
        <Text style={styles.kicker}>{kicker}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {children}
        <Text style={styles.footer}>BENGALURU, INDIA  ·  YOUR CITY, YOUR PACE</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function LoginScreen({ authAvailable = true, onBack, onOpenRegistration, onLogin, onResetPassword }: CommonProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const submit = async () => {
    setError(''); setNotice('');
    if (!isEmail(email)) { setError('Enter a valid email address.'); return; }
    if (!password) { setError('Enter your password to continue.'); return; }
    setBusy(true);
    try { await onLogin?.(email, password); onBack(); }
    catch (reason) { setError(errorMessage(reason, 'login')); }
    finally { setBusy(false); }
  };

  const reset = async () => {
    setError(''); setNotice('');
    if (!isEmail(email)) { setError('Enter your email address first.'); return; }
    setBusy(true);
    try { await onResetPassword?.(email); setNotice('If an account uses this email, a password reset link is on its way.'); }
    catch (reason) { setError(errorMessage(reason, 'reset')); }
    finally { setBusy(false); }
  };

  return <AuthFrame onBack={onBack} kicker="WELCOME BACK, EXPLORER" title={'Pick up where\nyou left off.'} subtitle="Sign in to keep your saved places and field notes close.">
    <View style={styles.form}>
      {!authAvailable && <Text accessibilityRole="alert" style={styles.unavailable}>Account access is not available in this installation because its Firebase native modules are missing. You can go back and continue browsing as a guest.</Text>}
      <Field label="EMAIL ADDRESS" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={!busy} />
      <Field label="PASSWORD" value={password} onChangeText={setPassword} placeholder="Your password" secureTextEntry autoCapitalize="none" autoComplete="current-password" editable={!busy} />
      {authAvailable && <Pressable accessibilityRole="button" accessibilityLabel="Send password reset email" onPress={reset} disabled={busy} style={styles.resetLink}><Text style={styles.resetText}>Forgot your password?</Text></Pressable>}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
      {authAvailable && <PrimaryAction label="Sign in" busy={busy} onPress={submit} />}
      <View style={styles.switchRow}><Text style={styles.switchCopy}>New to the journal?</Text><Pressable accessibilityRole="button" accessibilityLabel="Create an account" onPress={onOpenRegistration} disabled={busy}><Text style={styles.switchAction}>Create an account</Text></Pressable></View>
      <Text style={styles.guestNote}>You can keep exploring as a guest at any time.</Text>
    </View>
  </AuthFrame>;
}

export function RegistrationScreen({ authAvailable = true, onBack, onOpenLogin, onRegister }: CommonProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    if (fullName.trim().length < 2) { setError('Enter your name so your journal has a name on it.'); return; }
    if (fullName.trim().length > 80) { setError('Keep your name to 80 characters or fewer.'); return; }
    if (!isEmail(email)) { setError('Enter a valid email address.'); return; }
    if (password.length < 8) { setError('Choose a password with at least 8 characters.'); return; }
    if (password !== confirmation) { setError('The passwords do not match yet.'); return; }
    setBusy(true);
    try { await onRegister?.(fullName.trim(), email, password); onBack(); }
    catch (reason) { setError(errorMessage(reason, 'registration')); }
    finally { setBusy(false); }
  };

  return <AuthFrame onBack={onBack} kicker="MAKE A LITTLE SPACE FOR WONDER" title={'Start your\ncity journal.'} subtitle="Create an account to carry your saved places and quests between sessions.">
    <View style={styles.form}>
      {!authAvailable && <Text accessibilityRole="alert" style={styles.unavailable}>Account creation is not available in this installation because its Firebase native modules are missing. You can go back and continue browsing as a guest.</Text>}
      <Field label="FULL NAME" value={fullName} onChangeText={setFullName} placeholder="How should we address you?" autoComplete="name" editable={!busy} />
      <Field label="EMAIL ADDRESS" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={!busy} />
      <Field label="PASSWORD  ·  8 CHARACTERS MINIMUM" value={password} onChangeText={setPassword} placeholder="Create a password" secureTextEntry autoCapitalize="none" autoComplete="new-password" editable={!busy} />
      <Field label="CONFIRM PASSWORD" value={confirmation} onChangeText={setConfirmation} placeholder="Enter it once more" secureTextEntry autoCapitalize="none" autoComplete="new-password" editable={!busy} />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      {authAvailable && <PrimaryAction label="Create account" busy={busy} onPress={submit} />}
      <View style={styles.switchRow}><Text style={styles.switchCopy}>Already have an account?</Text><Pressable accessibilityRole="button" accessibilityLabel="Go to sign in" onPress={onOpenLogin ?? onBack} disabled={busy}><Text style={styles.switchAction}>Sign in</Text></Pressable></View>
      <Text style={styles.guestNote}>Guest browsing stays available without signing in.</Text>
    </View>
  </AuthFrame>;
}

export function GuestMigrationPrompt({
  state,
  onMerge,
  onKeepSeparate,
}: {
  state: import('../../state/appState').AppState;
  onMerge: () => Promise<void>;
  onKeepSeparate: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const beginMerge = async () => {
    setBusy(true); setError('');
    try { await onMerge(); } catch { setError('Your guest notes could not be merged yet. Please check your connection and try again.'); }
    finally { setBusy(false); }
  };
  const progressCount = Object.values(state.questProgress).filter(status => status !== 'Available').length;
  return <View style={styles.migrationBackdrop}>
    <View style={styles.migrationPaper}>
      <Text style={styles.kicker}>A NOTE FROM YOUR GUEST JOURNAL</Text>
      <Text style={styles.migrationTitle}>Bring your field notes along?</Text>
      <Text style={styles.subtitle}>Your guest session has {state.savedPlaceIds.length} saved {state.savedPlaceIds.length === 1 ? 'place' : 'places'}, {state.savedQuestIds.length} saved {state.savedQuestIds.length === 1 ? 'quest' : 'quests'} and {progressCount} started or completed {progressCount === 1 ? 'quest' : 'quests'}.</Text>
      <Text style={styles.migrationBody}>Merge adds missing saves and keeps whichever quest status is further along. Existing account entries are preserved. You can also keep the account separate.</Text>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <PrimaryAction label="Merge guest notes" busy={busy} onPress={beginMerge} />
      <Pressable accessibilityRole="button" onPress={onKeepSeparate} disabled={busy} style={styles.separateButton}><Text style={styles.separateText}>Keep account separate</Text></Pressable>
    </View>
  </View>;
}

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof TextInput>) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={palette.muted} style={styles.input} {...props} /></View>;
}

function PrimaryAction({ label, busy, onPress }: { label: string; busy: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: busy }} onPress={onPress} disabled={busy} style={[styles.primaryAction, busy && styles.disabled]}>
    {busy ? <ActivityIndicator color={palette.sheet} /> : <Text style={styles.primaryText}>{label}  ↗</Text>}
  </Pressable>;
}

const styles = StyleSheet.create({
  frame: { backgroundColor: palette.paper, flex: 1 },
  frameContent: { flexGrow: 1, paddingBottom: 30, paddingHorizontal: 25 },
  back: { alignSelf: 'flex-start', marginTop: 15, paddingVertical: 10 },
  backText: { color: palette.walnut, fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  brandStamp: { alignItems: 'center', alignSelf: 'center', borderColor: palette.rule, borderWidth: 1, marginBottom: 30, marginTop: 18, paddingHorizontal: 19, paddingVertical: 11 },
  brandInitial: { color: palette.cinnamon, fontFamily: 'Georgia', fontSize: 25, fontStyle: 'italic' },
  brandName: { color: palette.ink, fontSize: 10, fontWeight: '800', letterSpacing: 1.3, marginTop: 3 },
  brandSub: { color: palette.muted, fontSize: 6, letterSpacing: 1, marginTop: 4 },
  kicker: { color: palette.cinnamon, fontSize: 8, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: palette.ink, fontFamily: 'Georgia', fontSize: 35, lineHeight: 40, marginTop: 9 },
  subtitle: { color: palette.muted, fontSize: 11, lineHeight: 17, marginTop: 8 },
  form: { marginTop: 24 },
  field: { marginBottom: 14 },
  fieldLabel: { color: palette.walnut, fontSize: 7, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  input: { backgroundColor: palette.sheet, borderColor: palette.rule, borderWidth: 1, color: palette.ink, fontSize: 13, minHeight: 47, paddingHorizontal: 13, paddingVertical: 10 },
  resetLink: { alignSelf: 'flex-end', marginBottom: 14, marginTop: -5, paddingVertical: 5 },
  resetText: { color: palette.cinnamon, fontSize: 10, fontWeight: '600' },
  error: { backgroundColor: '#F5E4D9', color: '#8B3F2C', fontSize: 10, lineHeight: 15, marginBottom: 12, padding: 10 },
  notice: { backgroundColor: '#E5E8DA', color: palette.olive, fontSize: 10, lineHeight: 15, marginBottom: 12, padding: 10 },
  unavailable: { backgroundColor: '#F5E4D9', color: '#8B3F2C', fontSize: 10, lineHeight: 15, marginBottom: 14, padding: 10 },
  primaryAction: { alignItems: 'center', backgroundColor: palette.walnut, flexDirection: 'row', justifyContent: 'center', minHeight: 48, paddingHorizontal: 14 },
  primaryText: { color: palette.sheet, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  disabled: { opacity: 0.65 },
  switchRow: { alignItems: 'center', flexDirection: 'row', gap: 5, justifyContent: 'center', marginTop: 20 },
  switchCopy: { color: palette.muted, fontSize: 10 },
  switchAction: { color: palette.cinnamon, fontSize: 10, fontWeight: '700' },
  guestNote: { color: palette.olive, fontFamily: 'Georgia', fontSize: 10, fontStyle: 'italic', marginTop: 18, textAlign: 'center' },
  footer: { color: palette.muted, fontSize: 7, letterSpacing: 1, marginTop: 'auto', paddingTop: 32, textAlign: 'center' },
  migrationBackdrop: { ...StyleSheet.absoluteFill, alignItems: 'center', backgroundColor: 'rgba(42, 30, 22, 0.42)', justifyContent: 'center', padding: 24 },
  migrationPaper: { backgroundColor: palette.paper, borderColor: palette.rule, borderWidth: 1, maxWidth: 430, padding: 21, width: '100%' },
  migrationTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 26, lineHeight: 31, marginTop: 9 },
  migrationBody: { color: palette.walnut, fontSize: 10, lineHeight: 16, marginBottom: 18, marginTop: 13 },
  separateButton: { alignItems: 'center', paddingVertical: 14 },
  separateText: { color: palette.muted, fontSize: 10, fontWeight: '600' },
});


import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async () => {
    console.log('Login attempt:', username, password);
    
    if (!username || !password) {
      if (Platform.OS === 'web') {
        window.alert('Please enter username and password');
      } else {
        Alert.alert('Error', 'Please enter username and password');
      }
      return;
    }

    const result = await login(username, password);
    console.log('Login result:', result);
    
    if (result.success) {
      console.log('Login successful, navigating to panel');
      if (Platform.OS === 'web') {
        window.location.href = '/panel';
      } else {
        router.replace('/panel');
      }
    } else {
      console.log('Login failed:', result.message);
      if (Platform.OS === 'web') {
        window.alert(result.message || 'Invalid credentials');
      } else {
        Alert.alert('Login Failed', result.message || 'Invalid credentials');
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Background Gradient */}
      <View style={styles.backgroundContainer}>
        <View style={styles.gradientOverlay} />
      </View>

      {/* Login Card */}
      <View style={styles.loginCard}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <Text style={styles.logoText}>XTOM</Text>
          <Text style={styles.logoSubtext}>AI_INDIA</Text>
          <View style={styles.logoDivider} />
          <Text style={styles.welcomeText}>Welcome Back</Text>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter username"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={handleLogin}
            activeOpacity={0.8}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by Xtom Lua V4.0</Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
  },
  loginCard: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: '#0f0f0f',
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: '#1a1a1a',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 6,
  },
  logoSubtext: {
    fontSize: 14,
    color: '#FF3B30',
    letterSpacing: 3,
    marginTop: 4,
  },
  logoDivider: {
    width: 60,
    height: 3,
    backgroundColor: '#FF3B30',
    marginVertical: 16,
    borderRadius: 2,
  },
  welcomeText: {
    fontSize: 16,
    color: '#888',
    letterSpacing: 1,
  },
  formSection: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    color: '#999',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  loginButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#555',
    letterSpacing: 1,
  },
});

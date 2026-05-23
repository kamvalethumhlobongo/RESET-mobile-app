import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>RESET</Text>
        <Text style={styles.subtitle}>Turn mental overwhelm{"\n"}into daily clarity.</Text>
        
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace('/(tabs)/brain-dump')}
        >
          <Text style={styles.buttonText}>Try It Now</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => router.replace('/auth')}
        >
          <Text style={styles.loginLinkText}>Already have an account? Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#C5D7C0', // Matching Onboarding Sage
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2D3436',
    letterSpacing: 8,
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 20,
    color: '#2D3436',
    marginBottom: 60,
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 28,
  },
  button: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 60,
    paddingVertical: 20,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(45, 52, 70, 0.1)',
  },
  buttonText: {
    color: '#2D3436',
    fontSize: 20,
    fontWeight: 'bold',
  },
  loginLink: {
    marginTop: 24,
    padding: 10,
  },
  loginLinkText: {
    color: '#2D3436',
    fontSize: 14,
    textDecorationLine: 'underline',
    opacity: 0.7,
  },
});

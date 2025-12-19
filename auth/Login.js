import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  SafeAreaView,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Login = ({ navigation, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      return Alert.alert("Error", "Please enter email & password");
    }

    setIsLoading(true);

    try {
      const loginUrl = "http://192.168.1.10:5000/api/auth/login";
      
      const res = await axios.post(loginUrl, { 
        email: email.trim(), 
        password 
      });

      if (res.data.status === "success" && res.data.data.token) {
        const { token, name, email, role, user_id } = res.data.data;
        
        // Clear previous storage
        await AsyncStorage.multiRemove(["token", "userData"]);

        // Store user data
        await AsyncStorage.setItem("token", token);
        await AsyncStorage.setItem("userData", JSON.stringify({
          name,
          email,
          role,
          user_id
        }));

        Alert.alert("Success", "Login successful!");
        onLoginSuccess();
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.log("Login error:", error.response?.data || error.message);
      Alert.alert(
        "Login Failed",
        error.response?.data?.message || "Invalid email or password"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoid}
        >
          <View style={styles.background}>
            {/* Decorative Elements */}
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />
            
            {/* Header Section */}
            <View style={styles.header}>
              <Image
                source={{
                  uri: "https://cdn-icons-png.flaticon.com/512/2171/2171991.png",
                }}
                style={styles.logo}
              />
             
              <Text style={styles.appTitle}>Welcome Back!</Text>
              <Text style={styles.appSubtitle}>Sign in to continue your journey</Text>
            </View>

            {/* Form Container */}
            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/542/542638.png" }}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Email Address"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/3064/3064155.png" }}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Password"
                  secureTextEntry={!showPassword}
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholderTextColor="#94A3B8"
                />
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                >
                  <Image 
                    source={{ 
                      uri: showPassword 
                        ? "https://cdn-icons-png.flaticon.com/512/565/565655.png" 
                        : "https://cdn-icons-png.flaticon.com/512/565/565654.png" 
                    }}
                    style={styles.eyeIconImage}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.buttonDisabled]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading ? "Please wait..." : "Sign In"}
                </Text>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/271/271226.png" }}
                  style={styles.buttonIcon}
                />
              </TouchableOpacity>

              <View style={styles.socialContainer}>
                <Text style={styles.socialText}>Or continue with</Text>
                <View style={styles.socialButtons}>
                  <TouchableOpacity style={styles.socialButton}>
                    <Image 
                      source={{ uri: "https://cdn-icons-png.flaticon.com/512/300/300221.png" }}
                      style={styles.socialIcon}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialButton}>
                    <Image 
                      source={{ uri: "https://cdn-icons-png.flaticon.com/512/300/300201.png" }}
                      style={styles.socialIcon}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialButton}>
                    <Image 
                      source={{ uri: "https://cdn-icons-png.flaticon.com/512/2111/2111463.png" }}
                      style={styles.socialIcon}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>New to our platform? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Registration")}>
                  <Text style={styles.signupLink}>Create Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  keyboardAvoid: {
    flex: 1,
  },
  background: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F8FAFF",
  },
  decorCircle1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#E6F0FF",
    top: -50,
    left: -50,
    opacity: 0.8,
  },
  decorCircle2: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#F0F7FF",
    bottom: -50,
    right: -50,
    opacity: 0.8,
  },
  header: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 30,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 10,
    // Removed border
  },
  appName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#4F46E5",
    marginBottom: 5,
    letterSpacing: 1,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 8,
    textAlign: "center",
  },
  appSubtitle: {
    fontSize: 16,
    color: "#64748B",
    fontWeight: "400",
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 25,
    borderWidth: 2,
    borderColor: "#F1F5F9",
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  inputIcon: {
    width: 22,
    height: 22,
    marginRight: 12,
    tintColor: "#4F46E5",
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: "#1E293B",
    fontWeight: "500",
  },
  eyeIcon: {
    padding: 5,
  },
  eyeIconImage: {
    width: 20,
    height: 20,
    tintColor: "#64748B",
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 25,
  },
  forgotPasswordText: {
    color: "#4F46E5",
    fontSize: 14,
    fontWeight: "600",
  },
  loginButton: {
    backgroundColor: "#4F46E5",
    paddingVertical: 18,
    borderRadius: 15,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    backgroundColor: "#94A3B8",
    shadowColor: "#64748B",
  },
  loginButtonText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
    marginRight: 10,
  },
  buttonIcon: {
    width: 20,
    height: 20,
    tintColor: "#FFFFFF",
  },
  socialContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
  socialText: {
    color: "#64748B",
    fontSize: 14,
    marginBottom: 15,
    fontWeight: "500",
  },
  socialButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
  },
  socialButton: {
    backgroundColor: "#F8FAFC",
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  socialIcon: {
    width: 26,
    height: 26,
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  signupText: {
    color: "#64748B",
    fontSize: 14,
  },
  signupLink: {
    color: "#4F46E5",
    fontSize: 14,
    fontWeight: "700",
  },
});
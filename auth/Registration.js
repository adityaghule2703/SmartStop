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

const Registration = ({ navigation, route }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerUser = async () => {
    if (!name || !email || !password || !phone || !confirmPassword) {
      return Alert.alert("Error", "Please fill all fields");
    }

    if (password !== confirmPassword) {
      return Alert.alert("Error", "Passwords do not match");
    }

    if (password.length < 6) {
      return Alert.alert("Error", "Password must be at least 6 characters");
    }

    setIsLoading(true);

    try {
      const url = "http://192.168.1.10:5000/api/auth/register";
      const requestData = {
        name,
        email: email.trim(),
        password,
        phone,
        role: "user"
      };

      const res = await axios.post(url, requestData);

      if (res.data.status === "success") {
        Alert.alert("Success", "Registration successful! Please login.");
        navigation.replace("Login");
      } else {
        throw new Error(res.data.message || "Registration failed");
      }
    } catch (error) {
      console.log("Registration error:", error.response?.data || error);
      Alert.alert(
        "Registration Failed",
        error.response?.data?.message || "Something went wrong"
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
            <View style={styles.decorCircle3} />
            
            {/* Header with Back Button */}
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Image 
                source={{ uri: "https://cdn-icons-png.flaticon.com/512/507/507257.png" }}
                style={styles.backIcon}
              />
            </TouchableOpacity>

            {/* Header Section */}
            <View style={styles.header}>
              
              <Text style={styles.appTitle}>Join Our Community</Text>
              <Text style={styles.appSubtitle}>Create your account in seconds</Text>
            </View>

            {/* Form Container */}
            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" }}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Full Name"
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={styles.inputContainer}>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/732/732200.png" }}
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
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/126/126509.png" }}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Phone Number"
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputContainer}>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/3064/3064155.png" }}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Password (min 6 characters)"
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

              <View style={styles.inputContainer}>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/3064/3064155.png" }}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Confirm Password"
                  secureTextEntry={!showConfirmPassword}
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholderTextColor="#94A3B8"
                />
                <TouchableOpacity 
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                >
                  <Image 
                    source={{ 
                      uri: showConfirmPassword 
                        ? "https://cdn-icons-png.flaticon.com/512/565/565655.png" 
                        : "https://cdn-icons-png.flaticon.com/512/565/565654.png" 
                    }}
                    style={styles.eyeIconImage}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.registerButton, isLoading && styles.buttonDisabled]}
                onPress={registerUser}
                disabled={isLoading}
              >
                <Text style={styles.registerButtonText}>
                  {isLoading ? "Creating Account..." : "Create Account"}
                </Text>
                <Image 
                  source={{ uri: "https://cdn-icons-png.flaticon.com/512/4210/4210905.png" }}
                  style={styles.buttonIcon}
                />
              </TouchableOpacity>

              <View style={styles.termsContainer}>
                <Text style={styles.termsText}>
                  By signing up, you agree to our{" "}
                  <Text style={styles.termsLink}>Terms</Text> and{" "}
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>
              </View>

              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.loginLink}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default Registration;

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
    backgroundColor: "#F0F9FF",
  },
  decorCircle1: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#DCFCE7",
    top: -40,
    right: -40,
    opacity: 0.8,
  },
  decorCircle2: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FEF3C7",
    bottom: 100,
    left: -30,
    opacity: 0.7,
  },
  decorCircle3: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E0E7FF",
    bottom: -20,
    right: 50,
    opacity: 0.6,
  },
  backButton: {
    position: "absolute",
    top: 10,
    left: 10,
    zIndex: 10,
    padding: 10,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: "#4F46E5",
  },
  header: {
    alignItems: "center",
    marginTop: 50,
    marginBottom: 30,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 25,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  appTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 8,
    textAlign: "center",
  },
  appSubtitle: {
    fontSize: 15,
    color: "#64748B",
    fontWeight: "400",
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 25,
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  inputIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
    tintColor: "#10B981",
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: "#1E293B",
  },
  eyeIcon: {
    padding: 5,
  },
  eyeIconImage: {
    width: 20,
    height: 20,
    tintColor: "#64748B",
  },
  registerButton: {
    backgroundColor: "#10B981",
    paddingVertical: 16,
    borderRadius: 15,
    marginTop: 10,
    marginBottom: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0FA968",
  },
  buttonDisabled: {
    backgroundColor: "#94A3B8",
    borderColor: "#64748B",
  },
  registerButtonText: {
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
  termsContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  termsText: {
    color: "#64748B",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 16,
  },
  termsLink: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    color: "#64748B",
    fontSize: 14,
  },
  loginLink: {
    color: "#4F46E5",
    fontSize: 14,
    fontWeight: "700",
  },
});
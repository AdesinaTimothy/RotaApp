import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { MOCK_ROTA } from "@/data/mockRota";
import { BRAND } from "@/constants/shiftColors";
import { LoggedInUser } from "@/constants/types";

const USER_KEY = "@logged_in_user";
const QUICK_IDS = ["100001", "100005", "100009", "100012"];

export default function LoginScreen() {
  const [empNo, setEmpNo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    const trimmed = empNo.trim();
    if (!trimmed) {
      setError("Please enter your employee ID");
      return;
    }
    setLoading(true);
    const found = MOCK_ROTA.staff.find((s) => s.empNo === trimmed);
    if (!found) {
      setError("Employee ID not found. Please try again.");
      setLoading(false);
      return;
    }
    const user: LoggedInUser = {
      empNo: found.empNo,
      staffId: found.id,
      name: found.name,
      role: found.role,
    };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    setLoading(false);
    router.replace("/(tabs)/home");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Decorative circles */}
          <View style={styles.circleTopRight} />
          <View style={styles.circleBottomLeft} />

          {/* Logo */}
          <View style={styles.logoWrap}>
            <View style={styles.logoBox}>
              <Text style={styles.logoEmoji}>🏥</Text>
            </View>
          </View>
          <Text style={styles.brandName}>ShiftSync</Text>
          <Text style={styles.brandSub}>Staff Rota Portal</Text>

          {/* Glass card */}
          <View style={styles.card}>
            <Text style={styles.inputLabel}>EMPLOYEE ID</Text>
            <TextInput
              style={[styles.input, error ? styles.inputError : null]}
              placeholder="e.g. 120626"
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={empNo}
              onChangeText={(t) => {
                setEmpNo(t);
                setError("");
              }}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={handleLogin}
              returnKeyType="go"
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.btn, loading && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Sign In →</Text>
              )}
            </TouchableOpacity>

            {/* Quick-select chips */}
            <View style={styles.quickBox}>
              <Text style={styles.quickLabel}>TRY THESE IDs:</Text>
              <View style={styles.quickRow}>
                {QUICK_IDS.map((id) => (
                  <TouchableOpacity
                    key={id}
                    style={styles.quickChip}
                    onPress={() => {
                      setEmpNo(id);
                      setError("");
                    }}
                  >
                    <Text style={styles.quickChipText}>{id}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.darkest },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    paddingBottom: 48,
  },

  circleTopRight: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(99,179,237,0.08)",
    borderWidth: 1,
    borderColor: "rgba(99,179,237,0.15)",
  },
  circleBottomLeft: {
    position: "absolute",
    bottom: -40,
    left: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(99,179,237,0.05)",
    borderWidth: 1,
    borderColor: "rgba(99,179,237,0.1)",
  },

  logoWrap: { marginBottom: 12 },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: BRAND.accent,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: BRAND.accentLight,
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  logoEmoji: { fontSize: 28 },
  brandName: {
    fontWeight: "800",
    fontSize: 22,
    color: "#fff",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  brandSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 40 },

  card: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  inputLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "500",
    marginBottom: 8,
  },
  input: {
    width: "100%",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.08)",
    color: "#fff",
    fontSize: 16,
    letterSpacing: 2,
  },
  inputError: { borderColor: BRAND.danger },
  errorText: { color: BRAND.danger, fontSize: 12, marginTop: 8 },

  btn: {
    width: "100%",
    marginTop: 20,
    padding: 15,
    borderRadius: 12,
    backgroundColor: BRAND.accent,
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  quickBox: {
    marginTop: 20,
    padding: 12,
    backgroundColor: "rgba(99,179,237,0.1)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(99,179,237,0.2)",
  },
  quickLabel: { fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 8 },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  quickChip: {
    backgroundColor: "rgba(99,179,237,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  quickChipText: { color: "#90cdf4", fontSize: 12, fontWeight: "600" },
});

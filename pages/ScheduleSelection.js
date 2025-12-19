import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  FlatList,
} from "react-native";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

const ScheduleSelection = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { routeId, date, from, to } = route.params;

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [loadingSeats, setLoadingSeats] = useState(false);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://192.168.1.10:5000/api/schedules`,
        {
          params: {
            route_id: routeId,
            date: date,
          },
        }
      );

      if (response.data.status === "success") {
        setSchedules(response.data.data);
      } else {
        Alert.alert("Error", "Failed to fetch schedules");
      }
    } catch (error) {
      console.log("Error fetching schedules:", error);
      Alert.alert("Error", "Failed to fetch schedules");
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleSelect = async (schedule) => {
  setSelectedSchedule(schedule);
  
  // Navigate to StopSelection instead of SeatSelection
  navigation.navigate("StopSelection", {
    schedule: schedule,
    from: from,
    to: to,
    date: date,
  });
};

  const formatTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const renderScheduleCard = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.scheduleCard,
        selectedSchedule?.id === item.id && styles.selectedScheduleCard,
      ]}
      onPress={() => handleScheduleSelect(item)}
      disabled={loadingSeats}
    >
      <View style={styles.scheduleHeader}>
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(item.departure_time)}</Text>
          <View style={styles.durationContainer}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.durationText}>{item.duration_display}</Text>
          </View>
          <Text style={styles.timeText}>{formatTime(item.arrival_time)}</Text>
        </View>

        <View style={styles.fareContainer}>
          <Text style={styles.fareText}>₹{item.fare}</Text>
          <Text style={styles.fareLabel}>per seat</Text>
        </View>
      </View>

      <View style={styles.routeInfo}>
        <Text style={styles.routeText}>
          {item.route.origin} → {item.route.destination}
        </Text>
        <Text style={styles.dateText}>{formatDate(date)}</Text>
      </View>

      <View style={styles.busInfoContainer}>
        <View style={styles.busInfo}>
          <View style={styles.busIconContainer}>
            <Ionicons name="bus" size={20} color="#4F46E5" />
          </View>
          <View>
            <Text style={styles.busType}>{item.bus.type}</Text>
            <Text style={styles.busNumber}>{item.bus.bus_number}</Text>
          </View>
        </View>

        <View style={styles.seatsAvailable}>
          <Ionicons name="people-outline" size={16} color="#4CAF50" />
          <Text style={styles.seatsText}>
            {item.available_seats} seats available
          </Text>
        </View>
      </View>

      <View style={styles.amenitiesContainer}>
        {item.bus.amenities?.split(",").map((amenity, index) => (
          <View key={index} style={styles.amenityBadge}>
            <Ionicons
              name={
                amenity.trim() === "wifi"
                  ? "wifi-outline"
                  : amenity.trim() === "charging"
                  ? "flash-outline"
                  : "cafe-outline"
              }
              size={14}
              color="#666"
            />
            <Text style={styles.amenityText}>{amenity.trim()}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[
          styles.selectButton,
          selectedSchedule?.id === item.id && styles.selectedButton,
        ]}
        onPress={() => handleScheduleSelect(item)}
        disabled={loadingSeats}
      >
        {loadingSeats && selectedSchedule?.id === item.id ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <>
            <Text
              style={[
                styles.selectButtonText,
                selectedSchedule?.id === item.id && styles.selectedButtonText,
              ]}
            >
              {selectedSchedule?.id === item.id
                ? "Selecting Seats..."
                : "Select Schedule"}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={selectedSchedule?.id === item.id ? "#FFFFFF" : "#4F46E5"}
            />
          </>
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="#F7E3B2" barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text style={styles.loadingText}>Loading schedules...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#F7E3B2" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Select Schedule</Text>
          <Text style={styles.headerSubtitle}>
            {from} → {to}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {schedules.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image
              source={{
                uri: "https://cdn-icons-png.flaticon.com/512/4076/4076478.png",
              }}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No Schedules Available</Text>
            <Text style={styles.emptyText}>
              Sorry, there are no schedules available for this route on the
              selected date.
            </Text>
            <TouchableOpacity
              style={styles.backToHomeButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backToHomeText}>Back to Search</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={18} color="#4F46E5" />
                <Text style={styles.infoText}>
                  Travel Date: {formatDate(date)}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={18} color="#4F46E5" />
                <Text style={styles.infoText}>
                  Showing {schedules.length} schedule
                  {schedules.length !== 1 ? "s" : ""}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Available Schedules</Text>

            <FlatList
              data={schedules}
              renderItem={renderScheduleCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={styles.schedulesList}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ScheduleSelection;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7E3B2",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitleContainer: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    marginBottom: 20,
    tintColor: "#CCC",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    marginBottom: 30,
  },
  backToHomeButton: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backToHomeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  schedulesList: {
    paddingBottom: 30,
  },
  scheduleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  selectedScheduleCard: {
    borderColor: "#4F46E5",
    backgroundColor: "#F0F7FF",
  },
  scheduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  durationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  fareContainer: {
    alignItems: "flex-end",
  },
  fareText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FF9800",
  },
  fareLabel: {
    fontSize: 12,
    color: "#999",
  },
  routeInfo: {
    marginBottom: 16,
  },
  routeText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: "#666",
  },
  busInfoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  busInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  busIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F7FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  busType: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  busNumber: {
    fontSize: 12,
    color: "#666",
  },
  seatsAvailable: {
    flexDirection: "row",
    alignItems: "center",
  },
  seatsText: {
    fontSize: 12,
    color: "#4CAF50",
    marginLeft: 4,
    fontWeight: "500",
  },
  amenitiesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  amenityBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  amenityText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  selectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F7FF",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E0E7FF",
  },
  selectedButton: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5",
  },
  selectButtonText: {
    color: "#4F46E5",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },
  selectedButtonText: {
    color: "#FFFFFF",
  },
});
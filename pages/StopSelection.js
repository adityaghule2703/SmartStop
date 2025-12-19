import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  FlatList,
} from "react-native";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

const StopSelection = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { schedule, from, to, date } = route.params;

  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFromStop, setSelectedFromStop] = useState(null);
  const [selectedToStop, setSelectedToStop] = useState(null);
  const [loadingSeats, setLoadingSeats] = useState(false);

  useEffect(() => {
    fetchStops();
  }, []);

  const fetchStops = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://192.168.1.10:5000/api/routes/${schedule.route.id}/stops`
      );

      if (response.data.status === "success") {
        // Sort stops by sequence
        const sortedStops = response.data.data.sort((a, b) => a.sequence - b.sequence);
        setStops(sortedStops);
      } else {
        Alert.alert("Error", "Failed to fetch stops");
      }
    } catch (error) {
      console.log("Error fetching stops:", error);
      Alert.alert("Error", "Failed to fetch stops");
    } finally {
      setLoading(false);
    }
  };

  const handleFromStopSelect = (stop) => {
    setSelectedFromStop(stop);
    // If to stop is selected and comes before from stop, clear it
    if (selectedToStop && stop.sequence >= selectedToStop.sequence) {
      setSelectedToStop(null);
    }
  };

  const handleToStopSelect = (stop) => {
    // Validate that to stop comes after from stop
    if (selectedFromStop && stop.sequence <= selectedFromStop.sequence) {
      Alert.alert("Invalid Selection", "Destination stop must come after boarding stop");
      return;
    }
    setSelectedToStop(stop);
  };

  const handleProceedToSeats = async () => {
    if (!selectedFromStop || !selectedToStop) {
      Alert.alert("Selection Required", "Please select both boarding and destination stops");
      return;
    }

    setLoadingSeats(true);
    try {
      // Fetch seats for this schedule
      const response = await axios.get(
        `http://192.168.1.10:5000/api/buses/${schedule.bus.id}/seats`,
        {
          params: {
            schedule_id: schedule.id,
          },
        }
      );

      if (response.data.status === "success") {
        navigation.navigate("SeatSelection", {
          schedule: schedule,
          seatsData: response.data.data,
          from: from,
          to: to,
          date: date,
          boardingStopId: selectedFromStop.id,
          destinationStopId: selectedToStop.id,
          boardingStopName: selectedFromStop.name,
          destinationStopName: selectedToStop.name,
        });
      } else {
        Alert.alert("Error", "Failed to fetch seat information");
      }
    } catch (error) {
      console.log("Error fetching seats:", error);
      Alert.alert("Error", "Failed to fetch seat information");
    } finally {
      setLoadingSeats(false);
    }
  };

  const renderStopItem = ({ item, index }) => {
    const isFromSelected = selectedFromStop?.id === item.id;
    const isToSelected = selectedToStop?.id === item.id;
    const isDisabledForTo = selectedFromStop && item.sequence <= selectedFromStop.sequence;
    const isDisabledForFrom = selectedToStop && item.sequence >= selectedToStop.sequence;

    return (
      <View style={styles.stopItem}>
        <View style={styles.stopSequence}>
          <View style={styles.sequenceCircle}>
            <Text style={styles.sequenceText}>{index + 1}</Text>
          </View>
          {index < stops.length - 1 && <View style={styles.verticalLine} />}
        </View>
        
        <View style={styles.stopDetails}>
          <View style={styles.stopHeader}>
            <Text style={styles.stopName}>{item.name}</Text>
            <Text style={styles.stopSequenceLabel}>Stop #{item.sequence}</Text>
          </View>
          <Text style={styles.stopLocation}>{item.location}</Text>
          
          <View style={styles.stopActions}>
            <TouchableOpacity
              style={[
                styles.stopButton,
                isFromSelected && styles.fromStopSelected,
                isDisabledForFrom && styles.disabledButton,
              ]}
              onPress={() => handleFromStopSelect(item)}
              disabled={isDisabledForFrom}
            >
              <Ionicons 
                name={isFromSelected ? "checkmark-circle" : "location"} 
                size={16} 
                color={isFromSelected ? "#FFFFFF" : "#4F46E5"} 
              />
              <Text style={[
                styles.stopButtonText,
                isFromSelected && styles.selectedButtonText
              ]}>
                {isFromSelected ? "Boarding" : "Board Here"}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.stopButton,
                isToSelected && styles.toStopSelected,
                isDisabledForTo && styles.disabledButton,
              ]}
              onPress={() => handleToStopSelect(item)}
              disabled={isDisabledForTo}
            >
              <Ionicons 
                name={isToSelected ? "checkmark-circle" : "flag"} 
                size={16} 
                color={isToSelected ? "#FFFFFF" : "#10B981"} 
              />
              <Text style={[
                styles.stopButtonText,
                isToSelected && styles.selectedButtonText
              ]}>
                {isToSelected ? "Destination" : "Drop Here"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const formatTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="#F7E3B2" barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text style={styles.loadingText}>Loading stops...</Text>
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
          <Text style={styles.headerTitle}>Select Stops</Text>
          <Text style={styles.headerSubtitle}>
            {from} → {to}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Schedule Info */}
        <View style={styles.scheduleInfoCard}>
          <View style={styles.scheduleHeader}>
            <View>
              <Text style={styles.busName}>{schedule.bus.type}</Text>
              <Text style={styles.busNumber}>{schedule.bus.bus_number}</Text>
            </View>
            <View style={styles.timeContainer}>
              <Text style={styles.timeText}>{formatTime(schedule.departure_time)}</Text>
              <View style={styles.durationContainer}>
                <Ionicons name="time-outline" size={14} color="#666" />
                <Text style={styles.durationText}>{schedule.duration_display}</Text>
              </View>
              <Text style={styles.timeText}>{formatTime(schedule.arrival_time)}</Text>
            </View>
          </View>
          
          <View style={styles.selectedStopsSummary}>
            {selectedFromStop && (
              <View style={styles.selectedStop}>
                <Ionicons name="location" size={16} color="#4F46E5" />
                <Text style={styles.selectedStopText}>
                  Boarding: {selectedFromStop.name}
                </Text>
              </View>
            )}
            
            {selectedToStop && (
              <View style={styles.selectedStop}>
                <Ionicons name="flag" size={16} color="#10B981" />
                <Text style={styles.selectedStopText}>
                  Destination: {selectedToStop.name}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Ionicons name="information-circle" size={20} color="#4F46E5" />
          <View style={styles.instructionsText}>
            <Text style={styles.instructionsTitle}>How to select stops:</Text>
            <Text style={styles.instructionsDetail}>
              1. Tap "Board Here" for your boarding stop
            </Text>
            <Text style={styles.instructionsDetail}>
              2. Tap "Drop Here" for your destination stop
            </Text>
            <Text style={styles.instructionsDetail}>
              3. Destination must come after boarding stop
            </Text>
          </View>
        </View>

        {/* Stops List */}
        <View style={styles.stopsContainer}>
          <Text style={styles.sectionTitle}>Route Stops ({stops.length})</Text>
          
          <FlatList
            data={stops}
            renderItem={renderStopItem}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            contentContainerStyle={styles.stopsList}
          />
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.selectionSummary}>
          <Text style={styles.seatsCount}>
            {selectedFromStop && selectedToStop 
              ? `${selectedFromStop.name} → ${selectedToStop.name}`
              : "Select boarding & destination stops"
            }
          </Text>
          <Text style={styles.totalAmount}>₹{schedule.fare}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.proceedButton,
            (!selectedFromStop || !selectedToStop) && styles.disabledButton,
          ]}
          onPress={handleProceedToSeats}
          disabled={!selectedFromStop || !selectedToStop || loadingSeats}
        >
          {loadingSeats ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.proceedButtonText}>
                Select Seats
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default StopSelection;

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
  scheduleInfoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  scheduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  busName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  busNumber: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    fontSize: 16,
    fontWeight: "600",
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
  selectedStopsSummary: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  selectedStop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  selectedStopText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 8,
    fontWeight: "500",
  },
  instructionsCard: {
    flexDirection: "row",
    backgroundColor: "#F0F7FF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  instructionsText: {
    flex: 1,
    marginLeft: 12,
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
  },
  instructionsDetail: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  stopsContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  stopsList: {
    paddingBottom: 20,
  },
  stopItem: {
    flexDirection: "row",
    marginBottom: 20,
  },
  stopSequence: {
    alignItems: "center",
    marginRight: 16,
  },
  sequenceCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#4F46E5",
    justifyContent: "center",
    alignItems: "center",
  },
  sequenceText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  verticalLine: {
    width: 2,
    height: 40,
    backgroundColor: "#E0E0E0",
    marginTop: 4,
  },
  stopDetails: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  stopHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  stopName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  stopSequenceLabel: {
    fontSize: 12,
    color: "#666",
  },
  stopLocation: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
  },
  stopActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stopButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  fromStopSelected: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5",
  },
  toStopSelected: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  disabledButton: {
    backgroundColor: "#F5F5F5",
    borderColor: "#E0E0E0",
    opacity: 0.6,
  },
  stopButtonText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  selectedButtonText: {
    color: "#FFFFFF",
  },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  selectionSummary: {
    flex: 1,
  },
  seatsCount: {
    fontSize: 14,
    color: "#666",
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF9800",
  },
  proceedButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4F46E5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  disabledButton: {
    backgroundColor: "#A5B4FC",
  },
  proceedButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },
});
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
  Modal,
  TextInput,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

const SeatSelection = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { schedule, seatsData, from, to, date } = route.params;

  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPassengerModal, setShowPassengerModal] = useState(false);
  const [passengerDetails, setPassengerDetails] = useState([]);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (seatsData && seatsData.seats) {
      setSeats(seatsData.seats);
      // Initialize passenger details array
      const initialPassengers = Array(seatsData.seats.length).fill({
        name: "",
        age: "",
        gender: "male",
      });
      setPassengerDetails(initialPassengers);
    }
    fetchToken();
  }, [seatsData]);

  const fetchToken = async () => {
    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (storedToken) {
        setToken(storedToken);
      }
    } catch (error) {
      console.log("Error fetching token:", error);
    }
  };

  const handleSeatSelect = (seat) => {
    if (!seat.is_available) {
      Alert.alert("Seat Not Available", "This seat is already booked.");
      return;
    }

    const isSelected = selectedSeats.some((s) => s.id === seat.id);

    if (isSelected) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= 6) {
        Alert.alert("Limit Reached", "You can select maximum 6 seats.");
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleProceedToBooking = () => {
    if (selectedSeats.length === 0) {
      Alert.alert("No Seats Selected", "Please select at least one seat.");
      return;
    }
    setShowPassengerModal(true);
  };

  const handlePassengerDetailChange = (index, field, value) => {
    const updatedDetails = [...passengerDetails];
    updatedDetails[index] = {
      ...updatedDetails[index],
      [field]: value,
    };
    setPassengerDetails(updatedDetails);
  };

 const handleConfirmBooking = async () => {
  // Validate passenger details
  for (let i = 0; i < selectedSeats.length; i++) {
    const passenger = passengerDetails[i];
    if (!passenger.name.trim() || !passenger.age || !passenger.gender) {
      Alert.alert(
        "Incomplete Details",
        `Please fill all details for passenger ${i + 1}`
      );
      return;
    }
  }

  if (!token) {
    Alert.alert("Authentication Required", "Please login to continue.");
    return;
  }

  setLoading(true);
  try {
    const bookingData = {
      schedule_id: schedule.id,
      seats: selectedSeats.map((seat) => seat.seat_number),
      passenger_details: selectedSeats.map((seat, index) => ({
        name: passengerDetails[index].name,
        age: parseInt(passengerDetails[index].age),
        gender: passengerDetails[index].gender,
      })),
      boarding_stop_id: route.params.boardingStopId, // Get from route params
      destination_stop_id: route.params.destinationStopId, // Get from route params
    };

    // Add authorization header with token
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };

    const response = await axios.post(
      "http://192.168.1.10:5000/api/bookings",
      bookingData,
      config
    );

    if (response.data.status === "success") {
      Alert.alert(
        "Booking Successful",
        "Your booking has been confirmed!",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Home"),
          },
        ]
      );
    } else {
      Alert.alert("Booking Failed", response.data.message || "Please try again.");
    }
  } catch (error) {
    console.log("Booking error details:", error.response?.data || error.message);
    if (error.response?.status === 401) {
      Alert.alert(
        "Session Expired",
        "Your session has expired. Please login again.",
        [
          {
            text: "OK",
            onPress: async () => {
              // Clear storage and navigate to login
              await AsyncStorage.multiRemove(["token", "userData"]);
              navigation.navigate("Login");
            }
          }
        ]
      );
    } else {
      Alert.alert(
        "Booking Failed",
        error.response?.data?.message || "Please try again."
      );
    }
  } finally {
    setLoading(false);
    setShowPassengerModal(false);
  }
};

  const renderSeat = ({ item }) => {
    const isSelected = selectedSeats.some((s) => s.id === item.id);
    const seatNumber = parseInt(item.seat_number);

    // Determine seat position for layout
    const isWindow = item.seat_type === "window";
    const isAisle = item.seat_type === "aisle";

    return (
      <TouchableOpacity
        style={[
          styles.seat,
          isWindow && styles.windowSeat,
          isAisle && styles.aisleSeat,
          !item.is_available && styles.bookedSeat,
          isSelected && styles.selectedSeat,
        ]}
        onPress={() => handleSeatSelect(item)}
        disabled={!item.is_available}
      >
        <Text
          style={[
            styles.seatNumber,
            !item.is_available && styles.bookedSeatNumber,
            isSelected && styles.selectedSeatNumber,
          ]}
        >
          {item.seat_number}
        </Text>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
        )}
        {!item.is_available && (
          <Ionicons name="close-circle" size={16} color="#FF6B6B" />
        )}
      </TouchableOpacity>
    );
  };

  const formatTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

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
          <Text style={styles.headerTitle}>Select Seats</Text>
          <Text style={styles.headerSubtitle}>
            {from} → {to}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Bus Info Card */}
      <View style={styles.busInfoCard}>
        <View style={styles.busInfoRow}>
          <View>
            <Text style={styles.busName}>{schedule.bus.type}</Text>
            <Text style={styles.busNumber}>{schedule.bus.bus_number}</Text>
          </View>
          <View style={styles.operatorBadge}>
            <Text style={styles.operatorText}>{schedule.bus.operator}</Text>
          </View>
        </View>
        
        <View style={styles.timeInfo}>
          <View style={styles.timeBlock}>
            <Text style={styles.timeLabel}>Departure</Text>
            <Text style={styles.timeValue}>
              {formatTime(schedule.departure_time)}
            </Text>
          </View>
          <View style={styles.durationBlock}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.durationText}>{schedule.duration_display}</Text>
          </View>
          <View style={styles.timeBlock}>
            <Text style={styles.timeLabel}>Arrival</Text>
            <Text style={styles.timeValue}>
              {formatTime(schedule.arrival_time)}
            </Text>
          </View>
        </View>
        
        <View style={styles.fareInfo}>
          <Text style={styles.fareLabel}>Fare per seat:</Text>
          <Text style={styles.fareValue}>₹{schedule.fare}</Text>
        </View>
      </View>

      {/* Seat Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.availableSeat]} />
          <Text style={styles.legendText}>Available</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.selectedSeat]} />
          <Text style={styles.legendText}>Selected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.bookedSeat]} />
          <Text style={styles.legendText}>Booked</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.windowSeat]} />
          <Text style={styles.legendText}>Window</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.aisleSeat]} />
          <Text style={styles.legendText}>Aisle</Text>
        </View>
      </View>

      {/* Seat Layout */}
      <ScrollView style={styles.seatLayoutContainer}>
        <Text style={styles.sectionTitle}>Select Your Seats</Text>
        
        {/* Driver/Steering Wheel */}
        <View style={styles.driverSection}>
          <Ionicons name="car-sport" size={40} color="#666" />
          <Text style={styles.driverText}>Driver</Text>
        </View>

        {/* Seats Grid */}
        <View style={styles.seatsGrid}>
          <FlatList
            data={seats}
            renderItem={renderSeat}
            keyExtractor={(item) => item.id.toString()}
            numColumns={4}
            columnWrapperStyle={styles.seatRow}
            scrollEnabled={false}
          />
        </View>

        {/* Selected Seats Summary */}
        {selectedSeats.length > 0 && (
          <View style={styles.selectedSeatsContainer}>
            <Text style={styles.selectedSeatsTitle}>
              Selected Seats ({selectedSeats.length})
            </Text>
            <View style={styles.selectedSeatsList}>
              {selectedSeats.map((seat, index) => (
                <View key={seat.id} style={styles.selectedSeatItem}>
                  <Text style={styles.selectedSeatNumber}>
                    Seat {seat.seat_number}
                  </Text>
                  <Text style={styles.selectedSeatType}>
                    {seat.seat_type.charAt(0).toUpperCase() + seat.seat_type.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={styles.totalFare}>
              Total Fare: ₹{selectedSeats.length * schedule.fare}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.selectionSummary}>
          <Text style={styles.seatsCount}>
            {selectedSeats.length} seat{selectedSeats.length !== 1 ? "s" : ""} selected
          </Text>
          <Text style={styles.totalAmount}>
            ₹{selectedSeats.length * schedule.fare}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.proceedButton,
            selectedSeats.length === 0 && styles.disabledButton,
          ]}
          onPress={handleProceedToBooking}
          disabled={selectedSeats.length === 0 || loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.proceedButtonText}>
                {selectedSeats.length > 0
                  ? `Book ${selectedSeats.length} Seat${selectedSeats.length !== 1 ? "s" : ""}`
                  : "Select Seats"}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Passenger Details Modal */}
      <Modal
        visible={showPassengerModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Passenger Details</Text>
              <TouchableOpacity
                onPress={() => setShowPassengerModal(false)}
                disabled={loading}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <Text style={styles.modalSubtitle}>
                Please enter details for {selectedSeats.length} passenger
                {selectedSeats.length !== 1 ? "s" : ""}
              </Text>

              {selectedSeats.map((seat, index) => (
                <View key={seat.id} style={styles.passengerForm}>
                  <Text style={styles.passengerTitle}>
                    Passenger {index + 1} (Seat {seat.seat_number})
                  </Text>
                  
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    value={passengerDetails[index]?.name || ""}
                    onChangeText={(text) =>
                      handlePassengerDetailChange(index, "name", text)
                    }
                  />
                  
                  <View style={styles.rowInputs}>
                    <TextInput
                      style={[styles.input, styles.halfInput]}
                      placeholder="Age"
                      keyboardType="numeric"
                      value={passengerDetails[index]?.age || ""}
                      onChangeText={(text) =>
                        handlePassengerDetailChange(index, "age", text)
                      }
                    />
                    
                    <View style={[styles.input, styles.halfInput, styles.genderSelect]}>
                      <TouchableOpacity
                        style={[
                          styles.genderOption,
                          passengerDetails[index]?.gender === "male" &&
                            styles.selectedGender,
                        ]}
                        onPress={() =>
                          handlePassengerDetailChange(index, "gender", "male")
                        }
                      >
                        <Text
                          style={[
                            styles.genderText,
                            passengerDetails[index]?.gender === "male" &&
                              styles.selectedGenderText,
                          ]}
                        >
                          Male
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.genderOption,
                          passengerDetails[index]?.gender === "female" &&
                            styles.selectedGender,
                        ]}
                        onPress={() =>
                          handlePassengerDetailChange(index, "gender", "female")
                        }
                      >
                        <Text
                          style={[
                            styles.genderText,
                            passengerDetails[index]?.gender === "female" &&
                              styles.selectedGenderText,
                          ]}
                        >
                          Female
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmBooking}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmButtonText}>
                    Confirm Booking
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SeatSelection;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7E3B2",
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
  busInfoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  busInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  busName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  busNumber: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  operatorBadge: {
    backgroundColor: "#F0F7FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  operatorText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4F46E5",
  },
  timeInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  timeBlock: {
    alignItems: "center",
  },
  timeLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  durationBlock: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  durationText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  fareInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  fareLabel: {
    fontSize: 14,
    color: "#666",
  },
  fareValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF9800",
  },
  legendContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  legendBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: "#666",
  },
  seatLayoutContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  driverSection: {
    alignItems: "center",
    marginBottom: 30,
  },
  driverText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  seatsGrid: {
    marginBottom: 30,
  },
  seatRow: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  seat: {
    width: 70,
    height: 60,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    margin: 4,
  },
  windowSeat: {
    backgroundColor: "#E8F4FD",
    borderWidth: 2,
    borderColor: "#2196F3",
  },
  aisleSeat: {
    backgroundColor: "#F3E8FF",
    borderWidth: 2,
    borderColor: "#9333EA",
  },
  bookedSeat: {
    backgroundColor: "#F5F5F5",
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  selectedSeat: {
    backgroundColor: "#4F46E5",
    borderWidth: 2,
    borderColor: "#4F46E5",
  },
  seatNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  bookedSeatNumber: {
    color: "#999",
  },
  selectedSeatNumber: {
    color: "#FFFFFF",
  },
  availableSeat: {
    backgroundColor: "#E8F4FD",
    borderWidth: 2,
    borderColor: "#2196F3",
  },
  selectedSeatsContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  selectedSeatsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  selectedSeatsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
  },
  selectedSeatItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F7FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedSeatNumber: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4F46E5",
    marginRight: 4,
  },
  selectedSeatType: {
    fontSize: 10,
    color: "#666",
  },
  totalFare: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF9800",
    textAlign: "center",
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  modalContent: {
    padding: 20,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  passengerForm: {
    marginBottom: 20,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    padding: 16,
  },
  passengerTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  rowInputs: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfInput: {
    flex: 1,
    marginRight: 8,
  },
  genderSelect: {
    flexDirection: "row",
    padding: 0,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  genderOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  selectedGender: {
    backgroundColor: "#4F46E5",
  },
  genderText: {
    fontSize: 14,
    color: "#666",
  },
  selectedGenderText: {
    color: "#FFFFFF",
  },
  confirmButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
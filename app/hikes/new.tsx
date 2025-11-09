import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Hike = {
  id?: number;
  name: string;
  location: string;
  date: string;
  parking: string;
  length: string;
  lengthUnit: string;
  difficulty: string;
  rating: number;
  description: string;
  trailType: string;
};

export default function NewHike() {
  const router = useRouter();
  const { hike: hikeParam } = useLocalSearchParams();

  const [form, setForm] = useState<Hike>({
    name: "",
    location: "",
    date: "",
    parking: "",
    length: "",
    lengthUnit: "km",
    difficulty: "Easy",
    rating: 0,
    description: "",
    trailType: "",
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showLengthUnit, setShowLengthUnit] = useState(false);
  const [showDifficulty, setShowDifficulty] = useState(false);
  const [showTrailType, setShowTrailType] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Hike, string>>>({});

  const lengthUnits = ["km", "miles"];
  const difficulties = ["Easy", "Moderate", "Hard", "Very Hard"];
  const trailTypes = ["Loop", "Out and back", "Point to point"];

  useEffect(() => {
    if (hikeParam) {
      try {
        const parsed = JSON.parse(decodeURIComponent(hikeParam as string)) as Hike;
        setForm(parsed);
      } catch {
        Alert.alert("Error", "Failed to load hike data");
      }
    }
  }, [hikeParam]);

  const updateField = (field: keyof Hike, value: string | number) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof Hike, string>> = {};

    if (!form.name.trim()) newErrors.name = "Required";
    if (!form.location.trim()) newErrors.location = "Required";
    if (!form.date.trim()) newErrors.date = "Required";
    if (!form.parking) newErrors.parking = "Required";
    if (!form.length.trim()) newErrors.length = "Required";
    if (!form.difficulty) newErrors.difficulty = "Required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      Alert.alert("Incomplete form", "Please fill in all required fields", [{ text: "OK" }]);
      return;
    }

    const payload = JSON.stringify(form);
    router.push(`/hikes/confirm?hike=${encodeURIComponent(payload)}` as any);
  };

  const handleDateClick = () => {
    setShowDatePicker(!showDatePicker);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add New Hike</Text>
      </View>

      <ScrollView style={styles.formContainer} contentContainerStyle={styles.formContent}>
        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={(text) => updateField("name", text)}
            placeholder="Name of hike (Required)"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.field}>
          <TextInput
            style={styles.input}
            value={form.location}
            onChangeText={(text) => updateField("location", text)}
            placeholder="Location (Required)"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.field}>
          <Pressable style={styles.dateInput} onPress={handleDateClick}>
            <Text style={form.date ? styles.dateText : styles.datePlaceholder}>
              {form.date || "Click to select date (Required)"}
            </Text>
            <Text style={styles.calendarIcon}>📅</Text>
          </Pressable>
          {showDatePicker && (
            <TextInput
              style={[styles.input, { marginTop: 8 }]}
              value={form.date}
              onChangeText={(text) => updateField("date", text)}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Parking Available? (Required)</Text>
          <View style={styles.radioGroup}>
            <Pressable
              style={styles.radioOption}
              onPress={() => updateField("parking", "Yes")}
            >
              <View style={styles.radioCircle}>
                {form.parking === "Yes" && <View style={styles.radioSelected} />}
              </View>
              <Text style={styles.radioLabel}>Yes</Text>
            </Pressable>
            <Pressable
              style={styles.radioOption}
              onPress={() => updateField("parking", "No")}
            >
              <View style={styles.radioCircle}>
                {form.parking === "No" && <View style={styles.radioSelected} />}
              </View>
              <Text style={styles.radioLabel}>No</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.lengthContainer}>
            <TextInput
              style={[styles.input, styles.lengthInput]}
              value={form.length}
              onChangeText={(text) => updateField("length", text)}
              placeholder="Length (Required)"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            <Pressable
              style={styles.dropdown}
              onPress={() => setShowLengthUnit(!showLengthUnit)}
            >
              <Text style={styles.dropdownText}>{form.lengthUnit}</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </Pressable>
          </View>
          {showLengthUnit && (
            <View style={styles.dropdownMenu}>
              {lengthUnits.map((unit) => (
                <Pressable
                  key={unit}
                  style={styles.dropdownItem}
                  onPress={() => {
                    updateField("lengthUnit", unit);
                    setShowLengthUnit(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{unit}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Level of Difficulty (Required)</Text>
          <Pressable
            style={styles.dropdownFull}
            onPress={() => setShowDifficulty(!showDifficulty)}
          >
            <Text style={styles.dropdownText}>{form.difficulty}</Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </Pressable>
          {showDifficulty && (
            <View style={styles.dropdownMenu}>
              {difficulties.map((level) => (
                <Pressable
                  key={level}
                  style={styles.dropdownItem}
                  onPress={() => {
                    updateField("difficulty", level);
                    setShowDifficulty(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{level}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Rating (Required)</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable
                key={star}
                onPress={() => updateField("rating", star)}
                style={styles.star}
              >
                <Text style={styles.starText}>
                  {form.rating >= star ? "★" : "☆"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Trail type (Optional)</Text>
          <Pressable
            style={styles.dropdownFull}
            onPress={() => setShowTrailType(!showTrailType)}
          >
            <Text style={[styles.dropdownText, !form.trailType && styles.dropdownPlaceholder]}>
              {form.trailType || "Select trail type..."}
            </Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </Pressable>
          {showTrailType && (
            <View style={styles.dropdownMenu}>
              {trailTypes.map((type) => (
                <Pressable
                  key={type}
                  style={styles.dropdownItem}
                  onPress={() => {
                    updateField("trailType", type);
                    setShowTrailType(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{type}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View style={styles.field}>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={form.description}
            onChangeText={(text) => updateField("description", text)}
            placeholder="Description (Optional)"
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
          />
        </View>

        <Pressable style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Save hike</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f0f5",
  },
  header: {
    backgroundColor: "#7b68a6",
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  formContainer: {
    flex: 1,
  },
  formContent: {
    padding: 20,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    color: "#333",
  },
  dateInput: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  datePlaceholder: {
    fontSize: 16,
    color: "#999",
  },
  calendarIcon: {
    fontSize: 20,
  },
  radioGroup: {
    flexDirection: "row",
    gap: 24,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#7b68a6",
    justifyContent: "center",
    alignItems: "center",
  },
  radioSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#7b68a6",
  },
  radioLabel: {
    fontSize: 16,
    color: "#333",
  },
  lengthContainer: {
    flexDirection: "row",
    gap: 8,
  },
  lengthInput: {
    flex: 1,
  },
  dropdown: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 80,
  },
  dropdownFull: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownPlaceholder: {
    color: "#999",
  },
  dropdownArrow: {
    fontSize: 12,
    color: "#666",
  },
  dropdownMenu: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginTop: 4,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  starsContainer: {
    flexDirection: "row",
    gap: 8,
  },
  star: {
    padding: 4,
  },
  starText: {
    fontSize: 32,
    color: "#d4d4d4",
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#7b68a6",
    padding: 16,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

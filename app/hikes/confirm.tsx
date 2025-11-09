import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { insertHike, updateHike } from "../../lib/db";

type Hike = {
  id?: number;
  name: string;
  location: string;
  date: string;
  parking: string;
  length: string;
  lengthUnit?: string;
  difficulty: string;
  rating?: number;
  description?: string;
  trailType?: string;
};

export default function ConfirmHike() {
  const router = useRouter();
  const { hike: hikeParam } = useLocalSearchParams();

  const hike = useMemo(() => {
    if (!hikeParam) return null;
    try {
      return JSON.parse(decodeURIComponent(hikeParam as string)) as Hike;
    } catch {
      return null;
    }
  }, [hikeParam]);

  if (!hike) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>No data found</Text>
        <Text style={styles.errorText}>
          Unable to load hike details. Please go back and try again.
        </Text>
        <Pressable style={styles.errorButton} onPress={() => router.back()}>
          <Text style={styles.errorButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleEdit = () => {
    router.push(`/hikes/new?hike=${encodeURIComponent(JSON.stringify(hike))}` as any);
  };

  const handleSave = async () => {
    try {
      if (hike.id) {
        await updateHike({
          id: hike.id,
          name: hike.name,
          location: hike.location,
          date: hike.date,
          parking: hike.parking,
          length: hike.length,
          lengthUnit: hike.lengthUnit || 'km',
          difficulty: hike.difficulty,
          rating: hike.rating ?? 0,
          description: hike.description,
          trailType: hike.trailType,
        });
      } else {
        await insertHike({
          name: hike.name,
          location: hike.location,
          date: hike.date,
          parking: hike.parking,
          length: hike.length,
          lengthUnit: hike.lengthUnit || 'km',
          difficulty: hike.difficulty,
          rating: hike.rating ?? 0,
          description: hike.description,
          trailType: hike.trailType,
        });
      }

      Alert.alert(
        hike.id ? "Hike updated" : "Hike saved",
        hike.id ? "Your hike has been updated." : "Your hike has been recorded successfully.",
        [
          {
            text: "OK",
            onPress: () => router.push('/' as any),
          },
        ]
      );
    } catch (error) {
      console.error("Error saving hike:", error);
      Alert.alert("Error", "Failed to save hike. Please try again.");
    }
  };

  const DetailRow = ({ label, value }: { label: string; value: string | undefined }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value || "-"}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Confirm hike details</Text>
        <Text style={styles.subtitle}>
          Review your information before saving
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hike Details</Text>
        <DetailRow label="Name" value={hike.name} />
        <DetailRow label="Location" value={hike.location} />
        <DetailRow label="Date" value={hike.date} />
        <DetailRow label="Parking" value={hike.parking} />
  <DetailRow label="Length" value={`${hike.length} ${hike.lengthUnit || 'km'}`} />
        <DetailRow label="Difficulty" value={hike.difficulty} />
  <DetailRow label="Rating" value={typeof hike.rating === 'number' ? `${hike.rating}` : undefined} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Description</Text>
          <Text style={[styles.detailValue, styles.multilineValue]}>
            {hike.description || "-"}
          </Text>
        </View>
        <DetailRow label="Trail Type" value={hike.trailType} />
      </View>

      <View style={styles.buttonContainer}>
        <Pressable style={styles.editButton} onPress={handleEdit}>
          <Text style={styles.editButtonText}>Edit</Text>
        </Pressable>

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Confirm</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f0f5",
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#7b68a6",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  detailLabel: {
    width: 120,
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  multilineValue: {
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#7b68a6",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  editButton: {
    flex: 1,
    backgroundColor: "#7b68a6",
    borderWidth: 2,
    borderColor: "#7b68a6",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
    alignItems: "center",
  },
  editButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f3f0f5",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: "#7b68a6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  errorButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

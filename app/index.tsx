import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DBHike, deleteAllHikes, getAllHikes } from "../lib/db";

type SavedHike = DBHike & { id: number };

export default function HikesIndex() {
  const router = useRouter();
  const [hikes, setHikes] = useState<SavedHike[]>([]);

  const loadHikes = async () => {
    try {
      const rows = await getAllHikes();
      setHikes(rows.map(r => ({ ...r })) as SavedHike[]);
    } catch (error) {
      console.error("Error loading hikes:", error);
    }
  };

  const handleResetDb = () => {
    Alert.alert("Reset database", "Are you sure you want to delete ALL hikes? This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
          try {
            await deleteAllHikes();
            await loadHikes();
          } catch {
            Alert.alert("Error", "Failed to delete hikes");
          }
        }
      }
    ]);
  };

  useFocusEffect(
    useCallback(() => {
      loadHikes();
    }, [])
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>M-Hike</Text>
        {hikes.length > 0 && (
          <TouchableOpacity style={styles.resetButton} onPress={handleResetDb}>
            <Text style={styles.resetButtonIcon}>⋮</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {hikes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hikes recorded yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to add your first hike</Text>
          </View>
        ) : (
          hikes.map((hike) => (
            <TouchableOpacity
              key={hike.id}
              style={styles.hikeCard}
              onPress={() => router.push(`/hikes/${hike.id}` as any)}
            >
              <Text style={styles.hikeName}>{hike.name}</Text>
              <Text style={styles.hikeLocation}>{hike.location}</Text>
              <View style={styles.hikeFooter}>
                <Text style={styles.hikeDate}>{hike.date}</Text>
                <Text style={styles.hikeLength}>{`${hike.length} ${hike.lengthUnit}`}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/hikes/new' as any)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  resetButton: {
    width: 32,
    height: 32,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButtonIcon: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: "#999",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#bbb",
  },
  hikeCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  hikeName: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  hikeLocation: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  hikeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hikeDate: {
    fontSize: 13,
    color: "#888",
  },
  hikeLength: {
    fontSize: 13,
    color: "#888",
    fontWeight: "500",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#b8a8d9",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: "white",
    fontWeight: "300",
  },
});

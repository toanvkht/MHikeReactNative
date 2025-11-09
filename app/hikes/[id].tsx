import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DBHike, deleteHike, getHikeById } from '../../lib/db';

export default function HikeDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [hike, setHike] = useState<(DBHike & { id: number }) | null>(null);
  const numericId = Number(id);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const data = await getHikeById(Number(id));
      if (data) {
        setHike(data as any);
      }
    })();
  }, [id]);

  const handleDelete = () => {
    if (!numericId) return;
    Alert.alert('Delete Hike', 'Are you sure you want to delete this hike?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteHike(numericId);
            router.push('/' as any);
          } catch {
            Alert.alert('Error', 'Failed to delete hike');
          }
        }
      }
    ]);
  };

  const handleEdit = () => {
    if (!hike) return;
    const payload = encodeURIComponent(JSON.stringify({
      id: hike.id,
      name: hike.name,
      location: hike.location,
      date: hike.date,
      parking: hike.parking,
      length: hike.length,
      lengthUnit: hike.lengthUnit,
      difficulty: hike.difficulty,
      rating: hike.rating,
      description: hike.description,
      trailType: hike.trailType,
    }));
    router.push(`/hikes/new?hike=${payload}` as any);
  };

  if (!hike) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading hike...</Text>
      </View>
    );
  }

  return (
    <View style={styles.pageWrapper}>

      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Hike details</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.titleBlock}>
          <View style={styles.nameField}>
            <Text style={styles.nameText}>{hike.name}</Text>
          </View>
          <Text style={styles.locationText}>{hike.location}</Text>
        </View>

        <View style={styles.starsRow}>
          {[1,2,3,4,5].map((i) => (
            <Text key={i} style={i <= (hike.rating ?? 0) ? styles.starFilled : styles.starEmpty}>★</Text>
          ))}
        </View>

        <View style={styles.rowChips}>
          <View style={styles.chip}>
            <Text style={styles.chipIcon}>📅</Text>
            <Text style={styles.chipText}>Date: {hike.date}</Text>
          </View>
        </View>

        <View style={styles.rowChips}>
          <View style={styles.chip}><Text style={styles.chipText}>Length: {hike.length} {hike.lengthUnit}</Text></View>
        </View>
        <View style={styles.rowChips}>
          <View style={styles.chip}><Text style={styles.chipText}>Difficulty: {hike.difficulty}</Text></View>
        </View>
        <View style={styles.rowChips}>
          <View style={styles.chip}><Text style={styles.chipText}>Parking: {hike.parking}</Text></View>
        </View>
        <View style={styles.rowChips}>
          <View style={styles.chip}><Text style={styles.chipText}>Trail Type: {hike.trailType || '-'}</Text></View>
        </View>

        <View style={styles.descriptionBlock}>
          <Text style={styles.descLabel}>Description:</Text>
          <View style={styles.descInput}>
            <Text style={styles.descText}>{hike.description || ''}</Text>
          </View>
        </View>

      </ScrollView>
      {/* Bottom buttons */}
        <View style={styles.bottomButtons}>
          <View style={styles.row2}>
            <Pressable style={styles.primaryButton} onPress={handleEdit}>
              <Text style={styles.primaryButtonText}>Edit</Text>
            </Pressable>
            <Pressable style={styles.primaryButton} onPress={handleDelete}>
              <Text style={styles.primaryButtonText}>Delete</Text>
            </Pressable>
          </View>
        </View>
    </View>
  );
}


const styles = StyleSheet.create({
  pageWrapper: { 
    flex: 1, 
    backgroundColor: '#f3f0f5' 
  },
  appBar: { 
    backgroundColor: '#7b68a6', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    paddingTop: 18 
  },
  appBarTitle: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '700' 
  },
  container: { 
    flex: 1 
  },
  contentContainer: { 
    padding: 12, 
    paddingBottom: 120 
  },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#f3f0f5' 
  },
  loadingText: { 
    color: '#666' 
  },
  titleBlock: { 
  },
  nameField: { 
    borderWidth: 0, 
    borderColor: 'transparent', 
    borderRadius: 6, 
    paddingVertical: 6 
  },
  nameText: { 
    fontSize: 26, 
    fontWeight: '700', 
    color: '#333' 
  },
  locationText: { 
    marginTop: 4, 
    color: '#666', 
    fontStyle: 'italic', 
    fontSize: 20 
  },
  starsRow: { 
    flexDirection: 'row', 
    gap: 4
  },
  starFilled: { 
    color: '#000000ff', 
    fontSize: 35 
  },
  starEmpty: { 
    color: '#c8bfdc', 
    fontSize: 35 
  },
  rowChips: { 
    flexDirection: 'row', 
    flexWrap: 'wrap',
    gap: 8 
  },
  chip: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 0, 
    borderColor: 'transparent', 
    paddingVertical: 4, 
    borderRadius: 4 
  },
  chipIcon: { 
  },
  chipText: { 
    color: '#333' 
  },
  descriptionBlock: { 
    marginTop: 12 
  },
  descLabel: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: '#333', 
    marginBottom: 6, 
  },
  descInput: { 
    borderWidth: 0, 
    borderColor: 'transparent', 
    borderRadius: 4, 
    paddingHorizontal: 8, 
    paddingVertical: 10 
  },
  descText: { 
    color: '#333' 
  },
  panel: { 
    backgroundColor: 'white', 
    borderRadius: 8, 
    height: 220, 
    marginTop: 12, 
    borderWidth: 0, 
    borderColor: 'transparent' 
  },
  bottomButtons: { 
    marginTop: 0, 
    position: 'absolute', 
    bottom: 16, 
    left: 16,
    right: 16 
  },
  primaryWide: { 
    backgroundColor: '#7b68a6', 
    paddingVertical: 14, 
    borderRadius: 12, 
    alignItems: 'center' 
  },
  primaryWideText: { 
    color: 'white', 
    fontWeight: '700'
  },
  row2: { 
    flexDirection: 'row', gap: 12, marginTop: 12 
  },
  primaryButton: { 
    flex: 1, 
    backgroundColor: '#7b68a6', 
    paddingVertical: 14, 
    borderRadius: 25, 
    alignItems: 'center' 
  },
  primaryButtonText: { 
    color: 'white', 
    fontWeight: '700' 
  },
  inlineDetailRow: { 
    flexDirection: 'row', 
    marginTop: 4 
  },
  inlineDetailLabel: { 
    fontWeight: '600', 
    marginRight: 4, 
    color: '#444' 
  },
  inlineDetailValue: { 
    color: '#333' 
  },
});

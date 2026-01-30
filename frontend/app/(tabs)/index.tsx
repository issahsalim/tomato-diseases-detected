import { useState } from 'react';
import { StyleSheet, Alert, ActivityIndicator, ScrollView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ThemedButton } from '@/components/themed-button';

const API_URL = __DEV__ 
  ? Platform.select({
      android: 'http://192.168.5.212:8000',
      ios: 'http://localhost:8000',
      web: 'http://localhost:8000',
    })
  : 'https://your-production-api.com';


interface Prediction {
  disease: string;
  confidence: number;
}


interface PredictionResponse {
  success: boolean;
  predictions?: Prediction[];
  top_prediction?: Prediction;
  error?: string;
}

export default function HomeScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [topPrediction, setTopPrediction] = useState<Prediction | null>(null);


  const pickImage = async (useCamera: boolean = false) => {
    try {
      // Request permissions
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Camera permission is required to take photos.');
          return;
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Media library permission is required to select images.');
          return;
        }
      }

      // Launch image picker
      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0];
        setImage(selectedImage.uri);
        setPredictions([]);
        setTopPrediction(null);
      } else if (result.canceled) {
        // User cancelled, do nothing
        return;
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      console.error('Image picker error:', error);
    }
  };

  const predictDisease = async () => {
    if (!image) {
      Alert.alert('No Image', 'Please select an image first.');
      return;
    }

    setLoading(true);
    try {
      // Create form data
      const formData = new FormData();
      
      // Get filename from URI or use default
      const filename = image.split('/').pop() || 'image.jpg';
      const fileExtension = filename.split('.').pop() || 'jpg';
      const mimeType = `image/${fileExtension === 'jpg' ? 'jpeg' : fileExtension}`;
      
      // For React Native, we need to create a file object
      formData.append('image', {
        uri: Platform.OS === 'ios' ? image.replace('file://', '') : image,
        type: mimeType,
        name: filename,
      } as any);

      // Make API request
      // Note: Don't set Content-Type header - React Native will set it automatically with boundary
      const apiResponse = await fetch(`${API_URL}/api/predict/`, {
        method: 'POST',
        body: formData,
      });

      if (!apiResponse.ok) {
        throw new Error(`API error: ${apiResponse.status}`);
        Alert.alert('API error', `API error: ${apiResponse.status}`);
      }

      const data: PredictionResponse = await apiResponse.json();

      if (data.success && data.predictions) {
        setPredictions(data.predictions);
        if (data.top_prediction) {
          setTopPrediction(data.top_prediction);
        }
      } else {
        throw new Error(data.error || 'Prediction failed');
      }
    } catch (error) {
      console.error('Prediction error:', error);
      Alert.alert(
        'Prediction Error',
        error instanceof Error ? error.message : 'Failed to predict disease. Please check your backend connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setImage(null);
    setPredictions([]);
    setTopPrediction(null);
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Tomato Disease Prediction
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Upload or take a photo of a tomato leaf to predict diseases
        </ThemedText>

        {/* Image Display */}
        {image && (
          <ThemedView style={styles.imageContainer}>
            <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
          </ThemedView>
        )}

        {/* Action Buttons */}
        <ThemedView style={styles.buttonContainer}>
          <ThemedButton
            onPress={() => pickImage(false)}
            style={styles.button}
            disabled={loading}
          >
            <ThemedText style={styles.buttonText}> Choose from Gallery</ThemedText>
          </ThemedButton>

          <ThemedButton
            onPress={() => pickImage(true)}
            style={styles.button}
            disabled={loading}
          >
            <ThemedText style={styles.buttonText}>Take Photo</ThemedText>
          </ThemedButton>

          {image && (
            <>
              <ThemedButton
                onPress={predictDisease}
                style={[styles.button, styles.predictButton]}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={styles.buttonText}>Predict Disease</ThemedText>
                )}
              </ThemedButton>

              <ThemedButton
                onPress={clearResults}
                style={[styles.button, styles.clearButton]}
                disabled={loading}
              >
                <ThemedText style={styles.buttonText}>Clear</ThemedText>
              </ThemedButton>
            </>
          )} 
        </ThemedView>

        {/* Results */}
        {topPrediction && (
          <ThemedView style={styles.resultsContainer}>
            <ThemedText type="subtitle" style={styles.resultsTitle}>
              Prediction Result
            </ThemedText>
            <ThemedView style={styles.topPrediction}>
              <ThemedText type="defaultSemiBold" style={styles.diseaseName}>
                {topPrediction.disease}
              </ThemedText>
              <ThemedText style={styles.confidence}>
                Confidence: {topPrediction.confidence}%
              </ThemedText>
            </ThemedView>

            {predictions.length > 1 && (
              <>
                <ThemedText type="subtitle" style={styles.otherPredictionsTitle}>
                  Other Predictions
                </ThemedText>
                {predictions.slice(1).map((pred, index) => (
                  <ThemedView key={index} style={styles.predictionItem}>
                    <ThemedText style={styles.predictionDisease}>
                      {pred.disease}
                    </ThemedText>
                    <ThemedText style={styles.predictionConfidence}>
                      {pred.confidence}%
                    </ThemedText>
                  </ThemedView>
                ))}
              </>
            )}
          </ThemedView>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 20,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    marginBottom: 20,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'blue',
    minHeight: 50,
    justifyContent: 'center',
  },
  predictButton: {
    backgroundColor: '#34C759',
    marginTop: 8,
  },
  clearButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  resultsTitle: {
    marginBottom: 12,
    textAlign: 'center',
  },
  topPrediction: {
    padding: 16,
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  diseaseName: {
    fontSize: 20,
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  confidence: {
    fontSize: 16,
    opacity: 0.8,
  },
  otherPredictionsTitle: {
    marginTop: 8,
    marginBottom: 12,
    fontSize: 16,
  },
  predictionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 6,
    marginBottom: 8,
  },
  predictionDisease: {
    flex: 1,
    textTransform: 'capitalize',
  },
  predictionConfidence: {
    fontWeight: '600',
  },
});

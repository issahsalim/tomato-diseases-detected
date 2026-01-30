from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
import os
from PIL import Image
import io
import base64
from transformers import pipeline

# Initialize the classifier once when the module loads
classifier = None

def get_classifier():
    """Lazy load the classifier to avoid loading it on import"""
    global classifier
    if classifier is None:
        classifier = pipeline(
            "image-classification",
            model="linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification"
        )
    return classifier

@csrf_exempt
@require_http_methods(["POST"])
def predict_disease(request):
    """
    API endpoint to predict plant disease from uploaded image
    Expects: multipart/form-data with 'image' field
    Returns: JSON with predictions
    """
    try:
        if 'image' not in request.FILES:
            return JsonResponse({
                'error': 'No image file provided'
            }, status=400)
        
        image_file = request.FILES['image']
        
        # Read and process the image
        image = Image.open(image_file)
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Get predictions
        classifier_model = get_classifier()
        predictions = classifier_model(image)
        
        # Format the response
        # Get top 3 predictions
        top_predictions = sorted(predictions, key=lambda x: x['score'], reverse=True)[:3]
        
        result = {
            'success': True,
            'predictions': [
                {
                    'disease': pred['label'],
                    'confidence': round(pred['score'] * 100, 2)
                }
                for pred in top_predictions
            ],
            'top_prediction': {
                'disease': top_predictions[0]['label'],
                'confidence': round(top_predictions[0]['score'] * 100, 2)
            }
        }
        
        return JsonResponse(result)
    
    except Exception as e:
        return JsonResponse({
            'error': str(e),
            'success': False
        }, status=500)

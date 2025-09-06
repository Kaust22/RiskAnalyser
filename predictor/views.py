"""
Views for the RiskPredictor application
"""
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
import logging

from .ai_model import risk_predictor
from .openai_helper import get_counseling_advice, chat_with_ai

logger = logging.getLogger(__name__)

def index(request):
    """Home page view"""
    return render(request, 'index.html')

def dashboard(request):
    """Dashboard page view"""
    return render(request, 'dashboard.html')

def sessions(request):
    """Sessions page view"""
    return render(request, 'sessions.html')

def login_view(request):
    """Login page view"""
    return render(request, 'login.html')

@csrf_exempt
@require_http_methods(["POST"])
def predict_risk(request):
    """
    API endpoint to predict student dropout risk
    """
    try:
        # Parse request data
        data = json.loads(request.body)
        
        # Validate required fields
        required_fields = ['gender', 'attendance', 'study_hours', 'previous_score', 
                          'extracurricular', 'family_income', 'teacher_quality']
        
        for field in required_fields:
            if field not in data:
                return JsonResponse({
                    'success': False,
                    'error': f'Missing required field: {field}'
                }, status=400)
        
        # Make prediction using AI model
        result = risk_predictor.predict_risk(data)
        
        if result['success']:
            logger.info(f"Risk prediction successful: {result['risk_score']}")
            return JsonResponse(result)
        else:
            logger.error(f"Risk prediction failed: {result.get('error')}")
            return JsonResponse(result, status=500)
            
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Error in predict_risk: {e}")
        return JsonResponse({
            'success': False,
            'error': 'Failed to analyze risk. Please try again.'
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def get_counseling_advice(request):
    """
    API endpoint to get AI-powered counseling advice
    """
    try:
        data = json.loads(request.body)
        
        # Get student data and risk assessment from request
        student_data = data.get('student_data', {})
        risk_score = data.get('risk_score', 0)
        risk_level = data.get('risk_level', 'medium')
        
        # Get counseling advice
        advice = get_counseling_advice(student_data, risk_score, risk_level)
        
        return JsonResponse({
            'success': True,
            'advice': advice
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Error getting counseling advice: {e}")
        return JsonResponse({
            'success': False,
            'error': 'Failed to get counseling advice. Please try again.'
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def chat(request):
    """
    API endpoint for chatbot functionality
    """
    try:
        data = json.loads(request.body)
        message = data.get('message', '')
        history = data.get('history', [])
        
        if not message:
            return JsonResponse({
                'success': False,
                'error': 'Message is required'
            }, status=400)
        
        # Get AI response
        response = chat_with_ai(message, history)
        
        return JsonResponse({
            'success': True,
            'response': response
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'error': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        logger.error(f"Error in chat: {e}")
        return JsonResponse({
            'success': False,
            'error': 'Failed to get response. Please try again.'
        }, status=500)
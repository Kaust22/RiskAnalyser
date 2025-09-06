"""
AI model for student dropout risk prediction using Linear Regression
"""
import numpy as np
from sklearn.linear_model import LinearRegression
import logging

logger = logging.getLogger(__name__)

class StudentRiskPredictor:
    def __init__(self):
        """Initialize the risk prediction model"""
        self.model = LinearRegression()
        self._is_trained = False
        self._train_model()
    
    def _train_model(self):
        """Train the model with synthetic data for demonstration"""
        try:
            # Generate synthetic training data
            # Features: [gender, attendance, study_hours, previous_score, extracurricular, family_income, teacher_quality]
            X = np.array([
                # High risk samples
                [0, 45, 2, 250, 0, 0, 4],  # Low attendance, low study hours, low score, low income
                [1, 50, 1.5, 200, 0, 0, 3],
                [0, 60, 1, 180, 0, 0, 5],
                [1, 55, 2.5, 220, 0, 1, 4],
                [0, 40, 1.5, 160, 0, 0, 3],
                
                # Medium risk samples  
                [1, 70, 4, 300, 1, 1, 6],
                [0, 75, 3, 280, 0, 1, 5],
                [1, 65, 5, 320, 1, 0, 7],
                [0, 80, 3.5, 290, 0, 2, 6],
                [1, 68, 4.5, 310, 1, 1, 7],
                
                # Low risk samples
                [0, 90, 6, 420, 1, 2, 8],  # High attendance, good study hours, high score
                [1, 95, 7, 450, 1, 2, 9],
                [0, 88, 8, 380, 1, 1, 8],
                [1, 92, 6.5, 400, 1, 2, 9],
                [0, 85, 7.5, 460, 1, 2, 8],
            ])
            
            # Risk scores (0-10, where 0 is low risk, 10 is high risk)
            y = np.array([8.5, 8.0, 9.0, 7.5, 9.5,  # High risk
                         5.0, 4.5, 5.5, 4.0, 5.0,  # Medium risk  
                         1.5, 1.0, 2.0, 1.5, 2.0]) # Low risk
            
            # Train the model
            self.model.fit(X, y)
            self._is_trained = True
            logger.info("AI model trained successfully")
            
        except Exception as e:
            logger.error(f"Error training AI model: {e}")
            self._is_trained = False
    
    def predict_risk(self, student_data):
        """
        Predict dropout risk for a student
        
        Args:
            student_data (dict): Student data with keys:
                - gender: 0 (male) or 1 (female)  
                - attendance: percentage (0-100)
                - study_hours: daily hours (0-24)
                - previous_score: score (0-500)
                - extracurricular: 0 (not participating) or 1 (participating)
                - family_income: 0 (low), 1 (middle), 2 (high)
                - teacher_quality: rating (1-10)
                
        Returns:
            dict: Prediction result with risk score, level, message, and color
        """
        try:
            if not self._is_trained:
                self._train_model()
                if not self._is_trained:
                    raise Exception("Model training failed")
            
            # Convert student data to feature array
            features = np.array([[
                float(student_data['gender']),
                float(student_data['attendance']), 
                float(student_data['study_hours']),
                float(student_data['previous_score']),
                float(student_data['extracurricular']),
                float(student_data['family_income']),
                float(student_data['teacher_quality'])
            ]])
            
            # Make prediction
            risk_score = float(self.model.predict(features)[0])
            
            # Ensure risk score is within bounds
            risk_score = max(0, min(10, risk_score))
            
            # Determine risk level and message
            if risk_score <= 3:
                risk_level = 'low'
                risk_message = 'Student shows good academic progress with low dropout risk. Continue current support.'
                risk_color = '#4CAF50'  # Green
            elif risk_score <= 6:
                risk_level = 'medium'
                risk_message = 'Student needs attention. Consider additional support and monitoring.'
                risk_color = '#FF9800'  # Orange
            else:
                risk_level = 'high'
                risk_message = 'Student is at high risk of dropout. Immediate intervention recommended.'
                risk_color = '#F44336'  # Red
            
            return {
                'success': True,
                'risk_score': round(risk_score, 1),
                'risk_level': risk_level,
                'risk_message': risk_message,
                'risk_color': risk_color
            }
            
        except Exception as e:
            logger.error(f"Error predicting risk: {e}")
            return {
                'success': False,
                'error': str(e)
            }

# Global model instance
risk_predictor = StudentRiskPredictor()
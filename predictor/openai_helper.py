"""
OpenAI helper functions for counseling advice and chatbot
"""
import openai
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

def get_counseling_advice(student_data, risk_score, risk_level):
    """
    Get AI-powered counseling advice based on student data and risk assessment
    """
    try:
        # Return hardcoded advice if no OpenAI key is available
        if not settings.OPENAI_API_KEY:
            return _get_fallback_counseling_advice(risk_level)
        
        client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
        
        prompt = f"""
        Based on the following student assessment data, provide personalized counseling advice:
        
        Risk Score: {risk_score}/10 ({risk_level} risk)
        Gender: {'Female' if student_data.get('gender') == '1' else 'Male'}
        Attendance: {student_data.get('attendance')}%
        Daily Study Hours: {student_data.get('study_hours')}
        Previous Score: {student_data.get('previous_score')}/500
        Extracurricular Activities: {'Yes' if student_data.get('extracurricular') == '1' else 'No'}
        Family Income: {['Low', 'Middle', 'High'][int(student_data.get('family_income', 0))]}
        Teacher Quality Rating: {student_data.get('teacher_quality')}/10
        
        Please provide specific, actionable counseling recommendations focusing on:
        1. Academic improvement strategies
        2. Attendance improvement (if needed)
        3. Study habit recommendations
        4. Social and extracurricular engagement
        5. Family support strategies
        
        Keep the advice concise but comprehensive.
        """
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an experienced educational counselor providing guidance to help prevent student dropouts."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.7
        )
        
        return response.choices[0].message.content.strip()
        
    except Exception as e:
        logger.error(f"Error getting counseling advice: {e}")
        return _get_fallback_counseling_advice(risk_level)

def _get_fallback_counseling_advice(risk_level):
    """Provide fallback counseling advice when OpenAI is not available"""
    
    advice_templates = {
        'low': """
        **Excellent Progress!** 
        
        Your assessment shows you're on the right track. Here are some recommendations to maintain your success:
        
        • **Academic Excellence**: Continue your current study routine and seek advanced learning opportunities
        • **Leadership**: Consider taking on leadership roles in extracurricular activities
        • **Peer Support**: Help mentor other students who might be struggling
        • **Future Planning**: Start exploring career paths and higher education options
        • **Skill Development**: Focus on developing specialized skills in your areas of interest
        """,
        'medium': """
        **Attention Needed**
        
        Your assessment indicates some areas that need improvement. Here's a targeted action plan:
        
        • **Study Schedule**: Create a structured daily study routine with specific time blocks
        • **Attendance**: Make attending all classes a priority - aim for 90%+ attendance
        • **Support Network**: Connect with teachers during office hours for additional help
        • **Time Management**: Use planners or apps to organize assignments and deadlines
        • **Extracurriculars**: Consider joining activities that align with your interests
        • **Family Communication**: Keep your family informed about your academic progress
        """,
        'high': """
        **Immediate Action Required**
        
        Your assessment shows high risk factors. Immediate intervention is crucial:
        
        • **Emergency Support**: Contact your school counselor or advisor immediately
        • **Attendance Recovery**: Work with administration on an attendance improvement plan
        • **Academic Support**: Enroll in tutoring programs or peer study groups
        • **Personal Support**: Consider talking to a counselor about any personal challenges
        • **Family Involvement**: Engage family members in your education support system
        • **Resource Access**: Utilize all available school resources (library, labs, support programs)
        • **Goal Setting**: Create short-term, achievable academic goals
        """
    }
    
    return advice_templates.get(risk_level, advice_templates['medium'])

def chat_with_ai(message, history=None):
    """
    Handle chatbot conversations
    """
    try:
        # Return hardcoded responses if no OpenAI key is available
        if not settings.OPENAI_API_KEY:
            return _get_fallback_chat_response(message)
        
        client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
        
        messages = [
            {
                "role": "system", 
                "content": "You are a helpful educational counselor AI assistant. Provide supportive, practical advice about student success, study strategies, and academic challenges. Keep responses concise and actionable."
            }
        ]
        
        # Add conversation history if provided
        if history:
            messages.extend(history[-5:])  # Last 5 messages for context
        
        messages.append({"role": "user", "content": message})
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=300,
            temperature=0.7
        )
        
        return response.choices[0].message.content.strip()
        
    except Exception as e:
        logger.error(f"Error in chat: {e}")
        return _get_fallback_chat_response(message)

def _get_fallback_chat_response(message):
    """Provide fallback chat responses when OpenAI is not available"""
    
    message_lower = message.lower()
    
    if any(word in message_lower for word in ['attendance', 'absent', 'miss class']):
        return "Regular attendance is crucial for academic success. Try to attend at least 90% of classes. If you're having trouble, talk to your counselor about attendance support strategies."
    
    elif any(word in message_lower for word in ['study', 'homework', 'assignment']):
        return "Effective study habits include: creating a schedule, finding a quiet space, taking breaks, and seeking help when needed. Try the Pomodoro Technique: 25 minutes of focused study followed by a 5-minute break."
    
    elif any(word in message_lower for word in ['stress', 'anxiety', 'overwhelmed']):
        return "It's normal to feel stressed about academics. Try deep breathing exercises, regular breaks, and talking to someone you trust. Your school counselor can provide additional support resources."
    
    elif any(word in message_lower for word in ['grade', 'score', 'test', 'exam']):
        return "To improve your grades: review material regularly, participate in class, ask questions, and seek extra help if needed. Consider forming study groups with classmates."
    
    elif any(word in message_lower for word in ['time', 'manage', 'schedule']):
        return "Good time management includes: prioritizing tasks, using a planner, setting realistic goals, and avoiding procrastination. Start with the most important or difficult tasks first."
    
    else:
        return "I'm here to help with your academic questions! You can ask me about study strategies, time management, dealing with stress, improving grades, or any other school-related concerns."
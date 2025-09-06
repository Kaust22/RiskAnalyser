from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('sessions/', views.sessions, name='sessions'),
    path('login/', views.login_view, name='login'),
    path('api/predict_risk', views.predict_risk, name='predict_risk'),
    path('api/get_counseling_advice', views.get_counseling_advice, name='get_counseling_advice'),
    path('api/chat', views.chat, name='chat'),
]
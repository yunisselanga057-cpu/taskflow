"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path,include
from rest_framework.routers import DefaultRouter
from apps.projects.views import ProjectoViews
from apps.tasks.views import TaskViewSet
from apps.users.views import UserViewsSets,RegisterView
from rest_framework_simplejwt.views import(
    TokenObtainPairView,
    TokenRefreshView,
)
from apps.users.views import PerfilView
router = DefaultRouter()
router.register(r'projects',ProjectoViews,basename='projecto')
router.register(r'tasks',TaskViewSet,basename='tarefa')
router.register(r'users', UserViewsSets, basename='utilizador')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/',include(router.urls)),

    path('api/token/',TokenObtainPairView.as_view(),name='token_obtain_pair'),
    path('api/token/refresh',TokenRefreshView.as_view(), name='token_refresh'),
    path('api/register/',RegisterView.as_view(),name='register'),
    path('api/perfil/',PerfilView.as_view(),name='perfil'),
]

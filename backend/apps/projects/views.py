import sys
import os

from django.shortcuts import render
from .models import Project
from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets
from .serializers import ProjectoSerializer

class ProjectoViews(viewsets.ModelViewSet):
    serializer_class=ProjectoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user =  self.request.user
        if user.is_anonymous:
            return Project.objects.none()
        return Project.objects.filter(owner = user)
    def perform_create(self, serializer):
        serializer.save(owner = self.request.user)

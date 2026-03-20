from rest_framework import serializers
from .models import Project

class ProjectoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ['id','name','description','status','created_at','updated_at']
        read_only_fields=['id','created_at','updated_at']
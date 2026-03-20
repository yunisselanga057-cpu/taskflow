from django.contrib.auth import get_user_model
from rest_framework import viewsets,status,generics
from rest_framework.permissions import  IsAuthenticated,AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer,UserSerializer
from rest_framework.views import APIView

User = get_user_model()

class UserViewsSets(viewsets.ModelViewSet):
    permission_classes=[IsAuthenticated]
    serializer_class=UserSerializer

    def get_queryset(self):
        return User.objects.filter(id=self.request.user.id)
    
class PerfilView(generics.RetrieveAPIView):
    permission_classes=[IsAuthenticated]
    serializer_class=UserSerializer

    def get_object(self):
        return self.request.user
    
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self,request):
        serializer = RegisterSerializer(data = request.data)

        if serializer.is_valid():
            user = serializer.save()

            refresh = RefreshToken.for_user(user)

            return Response({
                'user':{
                    'id':user.id,
                    'nome_utilizador':user.username,
                    'email':user.email
                },
                'access':str(refresh.access_token),
                'refresh':str(refresh),
            },status=status.HTTP_201_CREATED)
        return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)




                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
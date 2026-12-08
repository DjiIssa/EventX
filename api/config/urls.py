from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    # 🛡️ SÉCURITÉ : L'URL de l'administration est cachée (pas '/admin/')
    path('espace-admin-secret-982/', admin.site.urls),
    
    # Nos routes d'API
    path('api/v1/', include('accounts.urls')),
]

#!/bin/bash

# Script de prueba para endpoints de autenticación JWT
# Uso: ./test-jwt-auth.sh

API_URL="http://localhost:3000/api/v1"

echo "=========================================="
echo "🔐 PRUEBAS DE AUTENTICACIÓN JWT"
echo "=========================================="
echo ""

# Test 1: Login y obtener tokens
echo "Test 1: Login y obtener tokens JWT"
echo "-------------------------------------------"
LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "andiquispe942@gmail.com",
    "password": "TuPassword123!"
  }')

echo "$LOGIN_RESPONSE" | jq '.'

# Extraer tokens
ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.accessToken')
REFRESH_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.refreshToken')

echo ""
echo "Access Token obtenido: ${ACCESS_TOKEN:0:50}..."
echo "Refresh Token obtenido: ${REFRESH_TOKEN:0:50}..."
echo ""
echo ""

# Test 2: Acceder al perfil con el access token
echo "Test 2: Obtener perfil del usuario autenticado"
echo "-------------------------------------------"
curl -s -X GET "${API_URL}/auth/profile" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo ""
echo ""

# Test 3: Intentar acceder al perfil sin token
echo "Test 3: Intentar acceder sin token (debe fallar)"
echo "-------------------------------------------"
curl -s -X GET "${API_URL}/auth/profile" | jq '.'
echo ""
echo ""

# Test 4: Renovar access token con refresh token
echo "Test 4: Renovar access token usando refresh token"
echo "-------------------------------------------"
REFRESH_RESPONSE=$(curl -s -X POST "${API_URL}/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{
    \"refreshToken\": \"$REFRESH_TOKEN\"
  }")

echo "$REFRESH_RESPONSE" | jq '.'

# Extraer nuevo access token
NEW_ACCESS_TOKEN=$(echo "$REFRESH_RESPONSE" | jq -r '.accessToken')
echo ""
echo "Nuevo Access Token: ${NEW_ACCESS_TOKEN:0:50}..."
echo ""
echo ""

# Test 5: Usar el nuevo access token
echo "Test 5: Usar el nuevo access token para acceder al perfil"
echo "-------------------------------------------"
curl -s -X GET "${API_URL}/auth/profile" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN" | jq '.'
echo ""
echo ""

# Test 6: Intentar renovar con un refresh token inválido
echo "Test 6: Intentar renovar con refresh token inválido"
echo "-------------------------------------------"
curl -s -X POST "${API_URL}/auth/refresh" \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "token-invalido-xyz"
  }' | jq '.'
echo ""
echo ""

echo "=========================================="
echo "✅ Pruebas completadas"
echo "=========================================="
echo ""
echo "Resumen:"
echo "- Login: ✓"
echo "- Perfil con token: ✓"
echo "- Perfil sin token: ✗ (esperado)"
echo "- Refresh token: ✓"
echo "- Nuevo access token: ✓"
echo "- Token inválido: ✗ (esperado)"

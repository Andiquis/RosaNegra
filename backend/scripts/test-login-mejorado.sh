#!/bin/bash

# Script para probar el login mejorado con respuesta minimalista
# Verifica que solo se devuelvan los campos necesarios

API_URL="http://localhost:3000/api/v1"

echo "=========================================="
echo "🔐 PRUEBA DE LOGIN MEJORADO"
echo "=========================================="
echo ""

# Test: Login exitoso y verificar estructura de respuesta
echo "Test: Login con usuario verificado"
echo "-------------------------------------------"
RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "andiquispe942@gmail.com",
    "password": "TuPassword123!"
  }')

echo "$RESPONSE" | jq '.'

echo ""
echo "=========================================="
echo "✅ VERIFICACIÓN DE ESTRUCTURA"
echo "=========================================="
echo ""

# Verificar que solo tenga los campos esperados
echo "Campos en la respuesta:"
echo "$RESPONSE" | jq 'keys'

echo ""
echo "Campos en user:"
echo "$RESPONSE" | jq '.user | keys'

echo ""
echo "Verificaciones:"
echo "- ✓ Tiene 'message': $(echo "$RESPONSE" | jq 'has("message")')"
echo "- ✓ Tiene 'user': $(echo "$RESPONSE" | jq 'has("user")')"
echo "- ✓ Tiene 'accessToken': $(echo "$RESPONSE" | jq 'has("accessToken")')"
echo "- ✓ Tiene 'refreshToken': $(echo "$RESPONSE" | jq 'has("refreshToken")')"
echo "- ✓ Tiene 'expiresIn': $(echo "$RESPONSE" | jq 'has("expiresIn")')"

echo ""
echo "user solo tiene campos mínimos:"
echo "- ✓ Tiene 'id': $(echo "$RESPONSE" | jq '.user | has("id")')"
echo "- ✓ Tiene 'nombre': $(echo "$RESPONSE" | jq '.user | has("nombre")')"
echo "- ✓ Tiene 'email': $(echo "$RESPONSE" | jq '.user | has("email")')"
echo "- ✓ Tiene 'roles': $(echo "$RESPONSE" | jq '.user | has("roles")')"

echo ""
echo "Verificar que NO tenga campos sensibles:"
echo "- ✗ NO tiene 'password': $(echo "$RESPONSE" | jq '.user | has("password")')"
echo "- ✗ NO tiene 'intentosLoginFallidos': $(echo "$RESPONSE" | jq '.user | has("intentosLoginFallidos")')"
echo "- ✗ NO tiene 'ipRegistro': $(echo "$RESPONSE" | jq '.user | has("ipRegistro")')"
echo "- ✗ NO tiene 'userAgent': $(echo "$RESPONSE" | jq '.user | has("userAgent")')"
echo "- ✗ NO tiene 'activo': $(echo "$RESPONSE" | jq '.user | has("activo")')"
echo "- ✗ NO tiene 'fechaCreacion': $(echo "$RESPONSE" | jq '.user | has("fechaCreacion")')"
echo "- ✗ NO tiene 'bloqueadoHasta': $(echo "$RESPONSE" | jq '.user | has("bloqueadoHasta")')"

echo ""
echo "=========================================="
echo "✅ Prueba completada"
echo "=========================================="

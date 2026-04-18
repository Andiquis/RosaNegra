#!/bin/bash

# Script de prueba para el endpoint de Login
# Uso: ./test-login.sh

API_URL="http://localhost:3000/api/v1"

echo "=========================================="
echo "🔐 PRUEBA DE LOGIN"
echo "=========================================="
echo ""

# Colores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Login exitoso
echo "Test 1: Login exitoso con usuario verificado"
echo "-------------------------------------------"
curl -X POST "${API_URL}/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "andiquispe942@gmail.com",
    "password": "TuPassword123!"
  }' | jq '.'
echo ""
echo ""

# Test 2: Credenciales incorrectas
echo "Test 2: Intento con contraseña incorrecta"
echo "-------------------------------------------"
curl -X POST "${API_URL}/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "andiquispe942@gmail.com",
    "password": "PasswordIncorrecta123!"
  }' | jq '.'
echo ""
echo ""

# Test 3: Usuario no existente
echo "Test 3: Intento con email no registrado"
echo "-------------------------------------------"
curl -X POST "${API_URL}/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "noexiste@example.com",
    "password": "Password123!"
  }' | jq '.'
echo ""
echo ""

# Test 4: Email sin formato válido
echo "Test 4: Email sin formato válido"
echo "-------------------------------------------"
curl -X POST "${API_URL}/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "emailinvalido",
    "password": "Password123!"
  }' | jq '.'
echo ""
echo ""

# Test 5: Campos vacíos
echo "Test 5: Intento con campos vacíos"
echo "-------------------------------------------"
curl -X POST "${API_URL}/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "",
    "password": ""
  }' | jq '.'
echo ""
echo ""

echo "=========================================="
echo "✅ Pruebas completadas"
echo "=========================================="

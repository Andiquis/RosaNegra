#!/bin/bash

# Cargar nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Ir al directorio del backend
cd "$(dirname "$0")"

# Cambiar a Node 20
nvm use 20

# Verificar versión
echo "Usando Node: $(node --version)"
echo "Directorio actual: $(pwd)"

# Iniciar el backend
pnpm run start:dev

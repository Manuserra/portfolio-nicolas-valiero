#!/bin/bash
# Pone una versión nueva (fecha y hora) en las direcciones del CSS y del JS de las tres versiones
# de la web, para que los navegadores descarguen los archivos nuevos en vez de usar los de su caché.
# Ejecutar antes de cada subida:  ./actualizar-version.sh
cd "$(dirname "$0")"
V=$(date +%Y%m%d%H%M)
for f in index.html v2/index.html v3/index.html; do
  perl -pi -e 's/((?:href|src)="(?:\.\.\/)?(?:css|js)\/[a-z]+\.(?:css|js))(?:\?v=[0-9]+)?"/$1?v='"$V"'"/g' "$f"
done
echo "Versión $V"

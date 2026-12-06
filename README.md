# DeltaX-Field
Aplicación de recopilación y verificación de información en terreno, con funcionamiento sin conexión a Internet. Registra productores, cultivos, encuestas, fotografías, coordenadas, metadatos, condiciones ambientales y evidencias

## Validación local de observaciones sintéticas

Con Python 3.11 o posterior, `validate_observation(record)` en
`field_observation.py` recibe un diccionario y devuelve los errores por campo.
Si el registro es válido devuelve `{}`. Los campos adicionales se permiten.

| Campo | Regla |
| --- | --- |
| `producer_id` | Identificador del productor como texto no vacío. |
| `crop` | Cultivo como texto no vacío. |
| `latitude` | Latitud numérica en grados, de −90 a 90 inclusive. |
| `longitude` | Longitud numérica en grados, de −180 a 180 inclusive. |
| `observed_at` | Fecha y hora en formato `YYYY-MM-DDTHH:MM:SS` con `Z` o un desplazamiento `±HH:MM`. Admite de uno a seis decimales de segundo. |

Las pruebas usan datos sintéticos y se ejecutan sin conexión ni dependencias externas.

```sh
python3 -B -m unittest -v
```

# Diseño: Cinematic Ambient Gradient Background

Implementar un fondo cinematográfico mediante CSS para el Hero del portafolio.

## Dirección visual

Crear una iluminación ambiental cálida y extremadamente sutil, situada en la esquina superior izquierda, que se desvanezca progresivamente hacia un negro profundo.

El fondo debe transmitir profundidad, elegancia y una estética cinematográfica premium.

## Implementación

Combinar tres técnicas:

1. Radial Gradient: fuente de iluminación gris cálida con un matiz amarillo/beige muy discreto, posicionada aproximadamente en 8% 0%.
2. Linear Gradient: transición diagonal desde un gris carbón cálido hacia negro profundo.
3. Vignette: oscurecimiento progresivo de bordes y esquinas.

Opcionalmente incorporar una textura de film grain mediante SVG feTurbulence con una opacidad aproximada de 0.02–0.04.

## Restricciones visuales

- No utilizar colores amarillos saturados.
- No crear una mancha circular evidente.
- Evitar transiciones abruptas entre colores.
- No utilizar degradados multicolor.
- El negro debe dominar la composición.
- La iluminación debe ser difusa y ambiental.
- Evitar que la textura de ruido resulte perceptible a simple vista.

## Integración

Implementar el fondo como una capa independiente del contenido y de la simulación de partículas.

Las partículas, textos y elementos interactivos deben renderizarse por encima del fondo.

Mantener el fondo responsive y evitar efectos que produzcan problemas de rendimiento.

## Criterio de aceptación

El resultado debe parecer una superficie oscura iluminada sutilmente desde la esquina superior izquierda, con una transición orgánica hacia negro absoluto.

No debe parecer un degradado CSS convencional ni competir visualmente con las animaciones del Hero.
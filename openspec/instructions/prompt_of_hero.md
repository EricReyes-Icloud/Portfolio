# Implementación: GPU Interactive Particle Stream

## Objetivo

Desarrollar un fondo animado de partículas interactivas inspirado en sistemas generativos de partículas realizados con Three.js y GPU Frame Buffer Objects (FBO).

El resultado debe ser una nube horizontal de miles de partículas diminutas, de color blanco y gris, suspendidas sobre un fondo negro. Las partículas deben presentar un movimiento orgánico, continuo y fluido, reaccionando físicamente al movimiento del cursor.

No se busca una animación CSS ni un conjunto de elementos DOM. Se requiere una simulación gráfica real acelerada por GPU.

## 1. Tecnologías

Utilizar:

- Three.js para renderizado WebGL.
- GLSL para Vertex Shaders y Fragment Shaders.
- WebGL2 cuando esté disponible.
- GPU Frame Buffer Objects (FBO) mediante una simulación Ping-Pong.
- Float Data Textures o formatos equivalentes compatibles con el dispositivo.
- GPUComputationRenderer de Three.js o una implementación propia de render targets alternados.

Toda la simulación de posiciones y velocidades debe ejecutarse en GPU, evitando cálculos individuales de partículas en JavaScript por cada frame.

## 2. Distribución de partículas

Crear inicialmente entre 50.000 y 100.000 partículas, con una arquitectura que permita ajustar la cantidad según el rendimiento del dispositivo.

Las partículas deben formar una corriente horizontal tridimensional:

- Mayor concentración en la región central.
- Menor densidad progresivamente hacia los extremos.
- Distribución orgánica, no geométricamente perfecta.
- Variación de profundidad para generar volumen.
- Silueta alargada, ligeramente ondulada y asimétrica.
- Dispersión suave en los bordes.

Utilizar distribuciones gaussianas y funciones procedurales para generar esta geometría inicial.

Evitar que las partículas formen una línea recta, una esfera o una nube circular.

## 3. Simulación y movimiento

Implementar un sistema de movimiento continuo utilizando:

- Curl Noise para generar un campo vectorial fluido.
- Simplex Noise o Perlin Noise para variaciones orgánicas.
- Integración de velocidad y posición.
- Inercia y amortiguación.
- Variaciones sutiles de movimiento a diferentes escalas.

Las partículas deben conservar cierta coherencia de movimiento y parecer parte de una corriente compartida.

No utilizar movimientos aleatorios independientes en cada frame.

El movimiento debe ser continuo, sin saltos, vibraciones, cambios repentinos ni reinicios visibles.

## 4. Interacción con el mouse

Implementar interacción mediante un campo de fuerzas asociado al cursor.

Requisitos:

- Detectar la posición del cursor.
- Convertir las coordenadas del mouse al espacio de simulación.
- Aplicar una fuerza de repulsión a las partículas cercanas.
- Permitir que la fuerza disminuya progresivamente con la distancia.
- Incorporar una componente tangencial opcional para producir un efecto de remolino.
- Utilizar parámetros ajustables para el radio, intensidad y amortiguación.

Las partículas deben reaccionar de forma natural, como si el cursor desplazara una nube de polvo.

La interacción debe ser suave y no provocar desplazamientos bruscos.

Cuando el cursor abandone una zona, las partículas deben recuperar progresivamente su trayectoria mediante la dinámica del campo de movimiento, sin teletransportarse a sus posiciones iniciales.

## 5. Apariencia visual

Reproducir la estética de la referencia:

- Fondo negro profundo (#08090C aproximadamente).
- Partículas blancas y grises.
- Tamaños muy pequeños y ligeramente variados.
- Bordes suaves y apariencia luminosa sutil.
- Variaciones de opacidad.
- Mayor densidad visual en el centro.
- Dispersión progresiva en los extremos.
- Profundidad visual mediante variaciones de tamaño y luminosidad.

Utilizar gl_PointCoord en el Fragment Shader para generar puntos circulares con bordes suaves.

Evitar partículas demasiado grandes, colores saturados, efectos de neón o apariencia de estrellas.

El resultado debe parecer polvo luminoso suspendido en una corriente de aire.

## 6. Renderizado

Implementar un sistema de renderizado eficiente:

- Instanced BufferGeometry o THREE.Points.
- Cada partícula debe consultar su posición desde la textura de simulación.
- Vertex Shader responsable de posicionamiento y tamaño.
- Fragment Shader responsable de apariencia, opacidad y suavizado.
- Evitar recrear geometrías y materiales durante la animación.
- Evitar allocations innecesarias por frame.
- Utilizar requestAnimationFrame.
- Considerar una estrategia de acumulación o blending adecuada sin sobreexponer la imagen.

## 7. Integración en la web

El fondo debe funcionar como un componente independiente y reutilizable.

Requisitos:

- Ocupar el 100% del contenedor padre.
- Adaptarse al tamaño de pantalla.
- Mantener las proporciones visuales de la corriente.
- No interferir con los botones, textos ni otros elementos de la interfaz.
- Utilizar pointer-events correctamente para no bloquear las interacciones de la web.
- Actualizar las dimensiones del renderer cuando cambie el viewport.
- Liberar correctamente geometrías, materiales, texturas y render targets al desmontarse.

Si se utiliza React, implementar la integración mediante un componente con ciclo de vida controlado y limpieza de recursos.

## 8. Optimización

La prioridad es conseguir una animación fluida y estable.

- Objetivo de 60 FPS en dispositivos compatibles.
- Controlar el pixel ratio, limitándolo cuando sea necesario.
- Ajustar la cantidad de partículas según las capacidades del dispositivo.
- Evitar operaciones costosas en CPU.
- Evitar crear objetos en cada frame.
- Considerar reducción de resolución de simulación cuando sea necesario.
- Implementar una alternativa visual simplificada si WebGL2 o los formatos de textura necesarios no están disponibles.
- Respetar prefers-reduced-motion.

## 9. Arquitectura y mantenibilidad

Separar responsabilidades:

- ParticleSimulation: gestión de la simulación GPU.
- ParticleRenderer: representación visual.
- ParticleShaders: shaders GLSL.
- ParticleInteraction: seguimiento del cursor y fuerzas.
- ParticleBackground: componente de integración con la aplicación.

Mantener los parámetros principales centralizados y configurables:

- particleCount
- particleSize
- flowSpeed
- noiseStrength
- interactionRadius
- interactionStrength
- damping
- opacity
- depthRange

## 10. Criterios de aceptación

La implementación se considerará terminada cuando:

1. La corriente de partículas tenga una apariencia similar a la referencia visual.
2. Las partículas permanezcan en movimiento incluso sin interacción.
3. El movimiento sea orgánico y no parezca aleatorio.
4. El cursor genere desplazamientos suaves y visibles.
5. Las partículas recuperen progresivamente su comportamiento después de la interacción.
6. No existan saltos o reinicios perceptibles.
7. El fondo sea responsive.
8. La simulación aproveche la GPU y no dependa de bucles de actualización individuales en JavaScript.
9. El componente pueda integrarse en la página sin interferir con su contenido.
10. El rendimiento sea estable y se degrade de manera controlada en dispositivos menos potentes.

## Instrucción final

Antes de implementar, inspecciona la arquitectura existente del proyecto y determina la mejor forma de integrar el componente.

No modifiques innecesariamente otros módulos de la aplicación.

Implementa primero la simulación base, después el comportamiento orgánico, posteriormente la interacción con el mouse y finalmente realiza los ajustes visuales y de rendimiento.

No declares terminada la implementación hasta comprobar visualmente el resultado en el navegador y verificar los criterios de aceptación.
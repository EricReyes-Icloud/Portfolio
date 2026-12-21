# Implementación: Cinematic Horizontal Text Reveal

## Objetivo

Implementar una animación tipográfica elegante y cinematográfica en la que el texto se revele progresivamente de izquierda a derecha, como si estuviera siendo escrito, pero sin utilizar el efecto tradicional de máquina de escribir.

La referencia visual es una animación de revelado horizontal mediante una máscara, donde el texto aparece de forma continua, suave y progresiva.

## 1. Tecnologías

Utilizar:
- GSAP para controlar las animaciones.
- CSS clip-path para implementar el revelado horizontal.
- Overflow hidden en los contenedores correspondientes.
- GSAP ScrollTrigger cuando la animación deba sincronizarse con el scroll.

No utilizar Three.js para esta animación.

## 2. Comportamiento visual

El texto debe:
- Comenzar completamente oculto.
- Revelarse desde el extremo izquierdo hacia el derecho.
- Mantener una velocidad constante y elegante durante el recorrido.
- Terminar completamente visible.
- No mostrar caracteres apareciendo de forma individual.
- No utilizar un cursor parpadeante.
- No producir saltos, parpadeos ni cambios de posición.

La sensación debe ser la de una máscara que descubre el texto progresivamente.

## 3. Tratamiento tipográfico

Implementar dos capas opcionales:

1. Una capa secundaria con texto delineado (stroke), opacidad reducida o color gris.
2. Una capa principal con el texto sólido en blanco.

La capa principal debe revelarse progresivamente sobre la secundaria, generando el contraste visual de la referencia.

Ambas capas deben mantener exactamente la misma tipografía, tamaño, alineación y posición.

Si el diseño no necesita la capa secundaria, permitir utilizar únicamente el texto sólido.

## 4. Movimiento

Configurar:
- Dirección: izquierda a derecha.
- Duración inicial: entre 0.8 y 1.4 segundos.
- Easing: power2.out o power3.out.
- Sin desplazamientos verticales excesivos.
- Sin escalados innecesarios.
- Sin rebotes.

El movimiento debe sentirse preciso, fluido y sofisticado.

## 5. Integración

Crear un componente reutilizable llamado TextReveal.

Debe admitir:
- Texto o contenido.
- Velocidad de animación.
- Retraso inicial.
- Tipo de revelado.
- Activación mediante entrada al viewport o mediante ScrollTrigger.
- Posibilidad de reproducir nuevamente la animación.

El componente debe respetar la accesibilidad: el texto completo debe permanecer disponible para lectores de pantalla.

## 6. Rendimiento

- Evitar animar propiedades que provoquen layout innecesario.
- Preferir clip-path o transformaciones compatibles con aceleración gráfica.
- Evitar dependencias adicionales si GSAP ya está instalado.
- Limpiar correctamente los contextos y animaciones al desmontar componentes React.
- Evitar conflictos entre animaciones y cambios de ruta.

## 7. Criterios de aceptación

La animación debe parecer un revelado continuo de texto, no una máquina de escribir.

Debe comenzar desde la izquierda, avanzar suavemente hacia la derecha y terminar sin saltos visuales.

Implementar primero una demostración aislada y comprobarla en el navegador antes de integrarla en todas las secciones del portafolio.
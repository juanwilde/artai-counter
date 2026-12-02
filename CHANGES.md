# Cambios Implementados - Kung Fu Counter v2.0

## Sin publicar — Artai Shuai Jiao

- El proyecto pasa a llamarse **Artai Shuai Jiao**: repositorio `juanwilde/artai-shuaijiao`, paquete `artai-shuaijiao.zip` y carpeta `artai-shuaijiao`. Las instalaciones anteriores siguen recibiendo el aviso de actualización (GitHub redirige el repo antiguo y cada Release incluye también `artai-counter.zip`).
- Nuevo `crear-acceso-directo.bat` (Windows): crea en el escritorio el acceso directo "Artai Shuai Jiao" a `counter.html` con el logo de Artai.

- La app pasa a ser solo de Shuai Jiao: se quita la modalidad Sanda (selector en "Configurar Combate", tercer asalto de desempate y descanso de decisión).
- Dos asaltos: al acabar el segundo termina el combate; si hay empate, "EMPATE · DECISIÓN DEL JUEZ" hasta que el juez suma el punto.
- Los combates de Sanda que ya estaban en el historial se siguen mostrando y exportando como "Sanda".
- Manual actualizado (sin la sección de Sanda) con capturas nuevas.

## v2.1 — Un único botón de reinicio y exportación a Excel

- **Un solo botón de reinicio** (verde, tecla `Escape`): guarda el combate en el historial y pone el marcador a cero. Se mantienen peso, categoría, logo, tiempos y modalidad.
- Eliminados el botón de "reiniciar timer" (tecla `R`) y el reinicio completo.
- Los combates vacíos (sin iniciar el tiempo ni puntos) no se guardan.
- Con un modal abierto, los atajos de teclado se desactivan y `Escape` lo cierra.
- **Distribución en .zip con aviso de actualización:** al abrir la app con internet comprueba si hay versión nueva y muestra un aviso con el botón "Descargar". La versión instalada se ve en el historial. Publicación con la Action "Publicar versión" (ver `PUBLICAR.md`).
- **Exportación a Excel (.xlsx)** en lugar de CSV: `historial_combates_AAAA-MM-DD.xlsx`, con columnas nuevas *Modalidad* y *Ganador*. Se genera en el navegador sin librerías, funciona sin conexión.
- **Fin de combate automático:** tras el último asalto el tiempo se para en 0:00 sin ir a otro descanso.
  - Shuai Jiao: termina al acabar el asalto 2.
  - Sanda: tras el asalto 2 siempre hay descanso, que es el tiempo del juez para meter el resultado. Durante ese descanso el marcador pasa de "2/2" a "2/3" en cuanto hay empate (y vuelve si deja de haberlo). Al terminar el descanso: sin empate, fin del combate; con empate, empieza el asalto 3 ("Asalto 3/3"). Al acabar el 3 termina siempre; si sigue el empate muestra "EMPATE · DECISIÓN DEL JUEZ" hasta que el juez añade el punto de desempate.
  - El descanso muestra el asalto: "DESCANSO · Asalto X/Y".
  - Con el combate terminado, ▶ y ⏸ se muestran en gris (deshabilitados): la única opción es el botón verde de reinicio.

## Resumen de Mejoras

### 1. **Botón de Reset Simplificado**
- **Antes**: 4 botones de timer (Play, Pause, Reset, Save & Reset)
- **Ahora**: Solo 4 botones, pero el botón de "Save & Reset" ahora abre un modal de confirmación
- **UX Mejorada**: El juez puede confirmar explícitamente antes de guardar y reiniciar

### 2. **Modal de Confirmación de Guardado y Reseteo**
- Nuevo modal: "Guardar y Reiniciar"
- Pregunta: "¿Guardar los resultados del combate actual y reiniciar para un nuevo combate?"
- **Cancelar**: No hace nada, el combate continúa
- **Guardar y Reiniciar**: Guarda los datos y prepara el app para el siguiente combate
- **Tecla Escape**: Abre el modal en lugar de guardar directamente

### 3. **Configurador de Tiempos Mejorado**
- **Formato m:s**: Ahora solo 2 campos en lugar de 4
  - "Tiempo de Asalto (m:s)" - Ej: 3:00
  - "Tiempo de Descanso (m:s)" - Ej: 1:00
- **Selector de Modo de Combate**:
  - **Sanda**: 2 asaltos (si hay empate, se va al tercer asalto)
  - **Shuai Jiao**: 2 asaltos de 3 minutos
- **Lógica de Asaltos**:
  - Muestra "COMBATE - Asalto X/2" en el display
  - Trackea `currentRound` y `maxRounds`
  - Auto-incrementa el número de asalto

### 4. **Display de Asalto**
- El display de modo muestra: `COMBATE - Asalto 1/2` o `COMBATE - Asalto 2/2`
- Muestra cuántos asaltos quedan por completar

## Funcionalidades

### Timer
- **Space**: Iniciar/Pausar timer
- **R**: Reiniciar timer (sin guardar)
- **Escape**: Mostrar modal de guardar y reiniciar

### Botones de Timer
1. ▶ Play (Espacio)
2. ⏸ Pause (Espacio)
3. ↻ Reset Timer (R)
4. 🔄 Guardar y Reiniciar (Escape) - abre modal de confirmación

### Puntuación
- **Azul**: Q (1pt), W (3pt), E (Warning)
- **Rojo**: U (1pt), I (3pt), O (Warning)
- **Penalizaciones Azul**: A (-1pt), S (-3pt), D (-Warning)
- **Penalizaciones Rojo**: J (-1pt), K (-3pt), L (-Warning)

### Modos de Combate

#### Sanda (散打)
- **Asaltos**: 2 asaltos + posible tercero si hay empate
- **Tiempo**: Configurable (por defecto 3:00)
- **Descanso**: Configurable (por defecto 1:00)
- **Lógica**: Si hay empate al final de 2 asaltos, se juega un tercer asalto

#### Shuai Jiao (摔跤)
- **Asaltos**: 2 asaltos
- **Tiempo**: Configurable (por defecto 3:00)
- **Descanso**: Configurable (por defecto 1:00)
- **Lógica**: 2 asaltos fijos

## Variables de Estado

### Nuevas Variables
```javascript
let combatMode = 'sanda';  // 'sanda' or 'shuaijiao'
let maxRounds = 2;         // Número máximo de asaltos
let currentRound = 1;      // Asalto actual
```

### Guardado en localStorage
Las nuevas variables se guardan junto con el estado:
- `combatMode`: Modo de combate seleccionado
- `currentRound`: Número de asalto actual
- `maxRounds`: Máximo de asaltos según el modo

## Testing Checklist

### Funcionalidad del Timer
- [ ] Iniciar timer con Space
- [ ] Pausar timer con Space
- [ ] Reiniciar timer con R (sin guardar)
- [ ] Verificar cambio de asalto (1 → 2 → 3)

### Modal de Guardado y Reseteo
- [ ] Abrir modal con botón de reset
- [ ] Abrir modal con tecla Escape
- [ ] Cancelar sin guardar (combat continúa)
- [ ] Guardar y reiniciar (combat se resetea)

### Configuración
- [ ] Configurar tiempo de asalto en formato m:s
- [ ] Configurar tiempo de descanso en formato m:s
- [ ] Seleccionar modo Sanda
- [ ] Seleccionar modo Shuai Jiao
- [ ] Verificar que se guarden los cambios

### Display de Asalto
- [ ] Verificar que muestre "COMBATE - Asalto 1/2"
- [ ] Verificar que muestre "COMBATE - Asalto 2/2"
- [ ] Verificar que el número de asalto incremente correctamente

### Puntuación
- [ ] Verificar que todas las teclas funcionen
- [ ] Verificar que las penalizaciones afecten al oponente
- [ ] Verificar que los warnings sumen puntos al oponente

### Persistencia
- [ ] Guardar configuración y recargar página
- [ ] Verificar que se mantengan el modo, tiempo y asaltos
- [ ] Verificar que el asalto actual se mantenga

## Mejoras de UX

1. **Claridad**: El modal de confirmación evita guardados accidentales
2. **Simplicidad**: Solo un botón de acción principal para guardar y reiniciar
3. **Transparencia**: El display de asalto muestra cuántos asaltos quedan
4. **Flexibilidad**: Configuración fácil en formato m:s
5. **Control**: El juez decide cuándo guardar cada combate

## Notas

- El modo Sanda soporta un tercer asalto opcional si hay empate (lógica futura)
- El contador de asaltos se resetea al guardar y reiniciar
- La configuración se mantiene entre combates
- Todo se guarda automáticamente en localStorage
- El historial registra el modo de combate de cada combate

## Actualización de Versión

Los archivos HTML y JavaScript ahora tienen versiones:
```html
<link rel="stylesheet" href="counter.css?v=1.0.0">
<script src="counter.js?v=1.0.0"></script>
```

Para forzar la actualización de los archivos, simplemente incrementa el número de versión.

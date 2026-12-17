# Croquis PM · Lobby en vivo

En el lobby **varios aparatos trabajan sobre el mismo croquis en vivo**: un computador del puesto de mando es el *host* y unas 5 personas más se unen desde celulares o computadores con un link o un QR. Cada persona entra con su nombre, cargo y nivel, y hay un chat para todos.

Corre sobre un servidor de mensajes público (EMQX), cifrado de extremo a extremo. Es el paso previo a la futura versión institucional, que usaría el ecosistema Microsoft 365 del Cuerpo (cuentas institucionales y SharePoint).

- App: https://lechugaluminio.github.io/Simulador-PM/
- Versión de pruebas, que recibe primero las novedades: https://lechugaluminio.github.io/Simulador-PM-Lobby/

## Cómo se usa

1. En el computador del puesto de mando: clic en la píldora gris **Práctica** de la barra superior.
2. Escribe tu nombre y cargo y aprieta **Crear lobby con este croquis**. El croquis que tienes abierto pasa a ser el del incidente.
3. Comparte el **link** o muestra el **QR**. Quien lo abra escribe su nombre y cargo y queda conectado.
4. La píldora de la barra superior muestra siempre el estado:
   - **Práctica · sin conexión** (gris): el croquis es solo de este aparato.
   - **En vivo** (verde, con borde verde bajo la barra): los cambios llegan a todos.
   - **Reconectando / Sin conexión** (naranjo): los cambios quedan guardados y se envían al volver.
   - **Sin señal del host** (rojo): el host no responde hace más de 15 s.
5. Mientras se está en un lobby, el croquis ya se comparte en vivo, así que el menú **Compartir** no muestra la *Copia para celular* ni el paso por QR entre teléfono y computador.
6. El host cierra el lobby con **Cerrar lobby para todos**. Cada uno conserva una copia del croquis en su aparato.

## Cómo funciona

- **El host manda.** Cada cambio (mover un carro, marcar un grifo, una nota) viaja al host, el host lo **numera** y lo reenvía a todos, y todos lo aplican en ese mismo orden. Así nunca hay dos versiones distintas del croquis. Si dos personas cambian lo mismo a la vez, gana el que llegó último al host, y todos ven el mismo resultado.
- **Verificación.** Cada 4 s el host envía una huella del croquis; si un aparato no coincide, pide el croquis completo y se corrige solo.
- **Sin conexión.** Si un aparato pierde la señal, sigue trabajando; sus cambios quedan "por enviar" y se mandan al volver. Si el host se reinicia, retoma el lobby y los demás se reconectan solos.
- **Bitácora con autor.** Cada entrada de la bitácora registra quién hizo el cambio (nombre y cargo).
- **Deshacer** se desactiva en el lobby: un cambio que ya llegó a los demás no se deshace solo en un aparato.
- **Niveles (sistema de honor).** Al unirse, cada persona declara su nivel; quien crea el lobby es siempre nivel 3. El host no aplica cambios de quien no es nivel 3.

  | Nivel | Para quién | Qué ve y hace |
  |---|---|---|
  | 1 · Voluntario | Cualquier miembro de la institución | Solo el mapa en escala territorial, sin barra lateral. Sin chat, bitácora ni formularios. No edita |
  | 2 · Capitán u oficial a cargo | Oficiales a cargo de compañías | Mapa territorial y estructural, bitácora (solo lectura) y chat. No edita el croquis |
  | 3 · Puesto de mando | DPOCI y Telecomunicaciones | Todas las funciones de Croquis PM |

- **Muchos conectados (modo liviano del nivel 1).** Los voluntarios de nivel 1 solo ven: no preguntan por el host cada 10 s (avisan que siguen conectados cada 60 s), no reciben el chat y no aparecen uno por uno en la lista. Lo que va dirigido a un aparato (el croquis al entrar, las respuestas del host, el historial del chat) viaja por un canal propio de ese aparato, no por el de todos. Así cada voluntario recibe lo mismo con 5 que con 100 conectados: el pulso del host cada 4 s y los cambios del croquis. El host ve en el panel del lobby cuántos hay de cada nivel.
- **Nivel 2 también liviano.** Los capitanes de nivel 2 avisan que siguen conectados cada 30 s y el host no les responde (el nivel 3 sigue preguntando cada 10 s y midiendo la demora). Mantienen el chat y el croquis en vivo igual que antes. La lista con nombres que se reparte a todos lleva solo al nivel 3; el nivel 2 aparece como conteo, y el host sigue viendo a cada uno. Con 22 capitanes, el host recibe unos 44 avisos por minuto en vez de 264 (132 preguntas y 132 respuestas). Si el host tiene una versión anterior del lobby, el nivel 2 sigue preguntando cada 10 s como antes.
- **Pasar el host.** En el panel del lobby, el host ve un botón *Pasar host* junto a cada conectado de nivel 3 (por ejemplo, para pasar el lobby de un computador personal al del puesto de mando en el K-3). El croquis numerado, la lista de conectados y el chat pasan al nuevo host y **nadie se desconecta**: los demás siguen enviando al mismo canal, que ahora escucha el nuevo host, y todos ven el aviso *Nuevo host del lobby*. El host anterior sigue conectado como nivel 3. Lo que alguien haya cambiado justo durante el paso se reenvía solo. Si el elegido no responde en 10 s, el host original sigue siéndolo.
- **Chat del lobby.** El botón *Chat*, junto a la píldora *En vivo*, abre un chat para todos los conectados. Cada mensaje lleva el **nombre y cargo con que la persona entró al lobby** (lo pone el host, así nadie puede firmar con otro nombre) y la hora. Con 📍 el chat se esconde y se **toca el mapa** donde se quiere marcar el punto (se puede arrastrar después o quitar); al enviar, el mensaje lo lleva y *Ver en el mapa* lleva a ese punto. *→ Bitácora* copia el mensaje a la bitácora del incidente. Los mensajes van cifrados igual que el croquis; quien entra tarde recibe los últimos 100 y, con el chat cerrado, los nuevos se avisan con un número en el botón.
- **Rastro de cambios (30 s).** Cuando otra persona mueve o borra un carro, una instalación o una zona, el lugar anterior queda **transparente**, con el nombre de quién lo cambió, y unido por una **línea punteada** a la nueva posición. Dura 30 segundos y se desvanece al final. Si el cambio no tiene sentido, basta con arrastrar la pieza de vuelta (o volver a dibujarla): el rastro desaparece solo cuando vuelve a su lugar. Los cambios propios no dejan rastro en la propia pantalla.
- **Diagnóstico.** En el panel del lobby: demora de ida y vuelta al host, demora con que llegan los cambios ajenos, mensajes y datos enviados/recibidos, reconexiones y si el croquis coincide con el del host.

## Seguridad

- **Cifrado de extremo a extremo** (AES-GCM de 256 bits). La clave se crea en el computador del host y va en el link después del `#`, una parte que el navegador nunca envía a ningún servidor. El servidor de mensajes solo ve datos ilegibles y no puede inyectar cambios: lo que no viene cifrado con la clave de la sala se descarta.
- **Nada queda guardado en el servidor** (sin mensajes retenidos). El croquis vive en los aparatos.
- **El link es la llave.** Quien lo tenga puede entrar: compártelo solo con tu equipo. (La aprobación de cada persona por el host y los roles vienen en la etapa 2.)
- Lo que el servidor sí puede ver: que hay tráfico, cuánto y desde qué direcciones IP.

## Del lobby a la versión institucional

Todo lo que habla con el servidor está en un solo archivo, [`lobby.js`](lobby.js). La app no sabe si del otro lado hay EMQX o SharePoint.

| Lo que la app necesita | Hoy (EMQX) | Versión institucional (Microsoft 365) |
|---|---|---|
| Identidad | Nombre y cargo escritos al entrar | Cuenta institucional (y cuenta de cargo) |
| Cambios en orden | El host numera cada cambio | SharePoint numera cada fila de la lista *Cambios* |
| Acceso | Link con clave | Grupos de SharePoint |
| Datos guardados | En los aparatos | Sitio de SharePoint del Cuerpo |

## Etapas

1. **Lobby y sincronización** ✔ — crear/unirse con link o QR, en vivo, estado visible, reconexión, diagnóstico.
2. Roles y sala de espera — PM, editor, colaborador, observador; el host aprueba a quien entra y puede echar a alguien.
3. Chat ligado al mapa — mensajes con ubicación o sobre un elemento, mensajes rápidos.
4. Archivo — cerrar incidente, repetición con barra de tiempo, exportar, usar como práctica.
5. Protección de versión — una versión nueva no se activa durante un incidente en curso.

## Mantener al día con Croquis PM

Este repositorio es una copia de [Simulador-PM](https://github.com/Lechugaluminio/Simulador-PM) con historial. Para traer las mejoras de la app:

```
git remote add upstream https://github.com/Lechugaluminio/Simulador-PM
git fetch upstream && git merge upstream/main
```

Los cambios de esta versión están casi todos en `lobby.js`, más unas pocas líneas en `index.html`, para que traer mejoras no genere conflictos.

---
Hecho por [Lechugaluminio](https://github.com/Lechugaluminio).


## Modo estudio

Cuando el host inicia el modo estudio (Menú → *Modo estudio*), el lobby funciona solo con **instructor** (el host) y **jugadores**. Los jugadores tienen las facultades del nivel 3 sobre el croquis de práctica, y el link lleva `&e=1` para que el formulario de unión no pregunte nivel. El escenario real nunca viaja por el lobby. Pasar host queda desactivado, y en el chat el instructor puede escribir con otro nombre (*Hablar como*).

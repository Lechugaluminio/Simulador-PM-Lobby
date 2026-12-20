# Croquis PM · tablero del puesto de mando

> **Versión de prueba: Lobby en vivo.** Esta copia agrega edición en vivo entre varios aparatos (host + invitados por link o QR), cifrada de extremo a extremo sobre EMQX. Ver **[LOBBY.md](LOBBY.md)**. App: https://lechugaluminio.github.io/Simulador-PM-Lobby/

**La pizarra queda libre para lo que solo cabe en la pizarra.** Croquis PM reemplaza el croquis dibujado a mano en el puesto de mando de bomberos por un mapa satelital. Los carros despachados se mueven como piezas de un juego de mesa, con su estado, función y lado. La pantalla grande del PM muestra la escena completa, y la pizarra física queda para el PAR y los detalles de un mayday.

- **Aplicación publicada:** https://lechugaluminio.github.io/Simulador-PM/
- **Video (60 s):** [docs/video.mp4](docs/video.mp4)
- Proyecto personal de [Lechugaluminio](https://github.com/Lechugaluminio). Pensado para el puesto de mando de bomberos (K-3, puesto de mando móvil).

![Croquis PM en uso: estructura con lados A–D, área con fuego, líneas, carros con sus estados, RIT, PC, zona de espera, ACV y MAYDAY](docs/demo.jpg)

*Prueba de funcionamiento: incidente en Las Enredaderas con Av. Fermín Vivaceta, Independencia.*

[![Video de demostración (60 s): clic para verlo](docs/video-portada.jpg)](docs/video.mp4)

*Video de demostración (60 s). Clic en la imagen para verlo.*

---

## 1. Concepto

En un incendio, el oficial del puesto de mando dibuja en una pizarra un croquis con la cuadra afectada, los lados A, B, C y D, el fuego y cada carro que llega. Ese dibujo se borra y se rehace a cada cambio, ocupa la pizarra que se necesita para la contabilidad de personal y nadie más lo ve.

Croquis PM propone que **el croquis sea un tablero vivo**:

- **El mapa es real.** Se busca la dirección del despacho y aparecen la imagen satelital, los nombres de calles, la numeración y los **grifos** publicados por Aguas Andinas.
- **Los carros son piezas.** Se pegan los códigos del despacho y se arrastran al mapa cuando llegan. Cada pieza lleva su color por tipo, su estado, su función y la salida a la que pertenece.
- **Las convenciones son las de siempre.** ✕ = carro sin función o que no puede cumplirla; ◯ = carro retirándose; símbolos SCI para el Puesto de Comando, la zona de espera y el ACV. No hay que aprender un lenguaje nuevo.
- **Dos escalas, sin mezclar.** Como en dos pizarras: la vista **Territorio** muestra el despliegue urbano (carros, líneas de abastecimiento, zona de espera, PAP, PAS, ACV, calles cortadas) y la vista **Estructura** lo que pasa dentro del edificio (humo, fuego, víctimas confirmadas, muros con riesgo de colapso). Las líneas de ataque, con el pitón en la punta, se ven en las dos. Cada vista muestra solo sus herramientas y atenúa lo de la otra, para que el croquis no se vuelva una ensalada de información.
- **La información no sale del equipo.** Todo vive en el navegador del computador del PM. No pasa por servidores ajenos ni por grupos de mensajería durante la emergencia.

**Qué queremos lograr:** que todos en el puesto de mando lean de un vistazo dónde está cada recurso y qué está haciendo, y que el oficial deje de redibujar para dedicarse a decidir.

---

## 2. Cómo se usa

1. **Buscar el lugar.** Escribir la dirección o el cruce del despacho (por ejemplo `Las Enredaderas & Avenida Fermín Vivaceta, Independencia`) y pulsar *Buscar*.
2. **Dibujar la estructura.** Botón **Zonas** → *Estructura* (los nodos se abren junto al botón): clic en las esquinas. Los lados **A–D** se ponen solos; el botón **A abajo** orienta el mapa como en la pizarra.
3. **Marcar el fuego.** *Zonas → Área fuego* (achurada), *Colapso*, *Foco*. Si hay riesgo de colapso, *Zonas → ZRM* marca la zona de resguardo de material mayor.
   En la vista **Estructura** (`Tab`) se agregan *Humo*, *Zonas → Muro con riesgo* y *Víctima* (cantidad; al marcarla rescatada queda como un punto verde chico).
   El botón **Equipos** abre en nodos *Pitones*, *RIT*, *Ventiladores*, *Escalas*, *ByR* (búsqueda y rescate), *Evacuación*, *Remoción* y una estrella más chica, *Especialidades*, que abre *USAR*, *HazMat*, *GRIMP* y *Patrimonial*.
   *Pitones* (línea de ataque, también en la barra de Territorio, sin piso): del carro al pitón; **la punta de la línea es el pitón** (chorro, monitor o espuma) y lleva el diámetro (38, 45, 52 o 70 mm). En Territorio se ve solo el recorrido, sin rótulo.
   *Pisos*: en el panel de la estructura se indican pisos y subterráneos; aparece la columna de pisos junto al edificio (ver 3.4).
4. **Cargar el despacho.** Elegir la salida (despacho inicial, 1ª a 6ª alarma, o *Sin alarma* para carros que salen solos al incidente), pegar los códigos (`B-21 BX-22 Q-7 RX-6…`) y pulsar *Agregar*. Quedan en **Por ubicar**.

   **Publicación de la Central.** Al empezar un *Nuevo incidente* la app pide el despacho: se pega ahí la publicación del 10-0 y se ubica la dirección y se cargan los carros. También se puede pegar después en el cuadro de carros, tal cual o como **enlace** a la publicación en X. La app propone el despacho y no agrega nada hasta confirmar:

   | Lo que trae la publicación | Lo que hace la app |
   |---|---|
   | `10-0-1`, `INCENDIO`, `SEGUNDA ALARMA DE INCENDIO`… | Nombre del incidente (si está vacío o es el mismo lugar) y salida: `10-0` → despacho inicial, `INCENDIO` → 1ª alarma, `SEGUNDA ALARMA` → 2ª…, `SALE … A …` → *Sin alarma* |
   | `CLAUDIO GAY / ABATE MOLINA, ESTACIÓN CENTRAL` | Busca el cruce en el mapa |
   | `BT-18 (Como PAS)`, `RX-8 (Como RIT)`, `H-17 (Como Cascada)` | Función del carro (PAS, RIT, Puesto de aire); la pastilla PAP/PAS aparece al ubicarlo o al darle la función, junto a ese carro (aunque haya otra cerca), y se mueve con él |
   | `B-9 (Alimenta Mecánica)` | Función del carro con el carro al que alimenta, tomado del mismo despacho: *Alimenta M-9* |
| `QR-8 (Q-8)` | Nota del carro (*Como Q-8*) |
   | `B-1 QN` | Carro de otro cuerpo (`B-1QN`), distinto del `B-1` |
   | `10-0-2` (edificio de 4 o más pisos) | Se aplica el **POE-EFEA** (ver 3.3): funciones pre-asignadas por orden de llegada |
   | 3ª alarma | Se anota en la bitácora que se establece el **SAAC** (POE-SAAC, clave 1-15) y se recuerda unir cada PAP con su PAS |
| Carros de una alarma mayor (pegados o agregados a mano con la salida 1ª…6ª) | El título pasa a *1ª Alarma · dirección*, *2ª Alarma · dirección*…; nunca baja |
| Incendio o alarma con la lista acumulada | Solo se agregan los carros nuevos, con la salida de esa publicación: si primero se pegó el 10-0 y luego el incendio, los del 10-0 quedan como despacho inicial y el resto como 1ª alarma |

   Con un enlace, el texto se pide al servicio público de X para insertar publicaciones (no requiere cuenta ni clave); lo único que se envía es el enlace. En Android, con la app instalada (*Agregar a la pantalla principal* / *Instalar app* en Chrome), **Croquis PM** aparece en el menú *Compartir* de la app de X y la publicación llega directo.
5. **Ubicar los carros al llegar.** Arrastrarlos al mapa: queda registrada la hora de llegada. La etiqueta con estado y función se ve al pasar el mouse por la pieza (o con el carro seleccionado), para no llenar la vista general. Lo mismo vale para el rótulo de las **instalaciones** (PC, Zona de espera, ACV, PAP, PAS, piscina) y de los **equipos**; ninguno aparece en el croquis de las planillas. Clic en la pieza para asignar estado, función (puede cumplir **varias a la vez**, por ejemplo *Ataque · Ventilación*) y nota. Cada tipo de carro ve como opción solo las funciones que le corresponden (ataque en B, BX, BM, M y Q; red seca en B; ByR en Q, B, BM, BX, R, RH y M; evacuación en M; iluminación en Q, M y BM; puesto de aire en H y RH; RIT en R y RH; corte de propagación en B, BX, Q, BM y M; Hazmat en H; abastecimiento en Z, B, BX y BT; PAP y PAS en Z y BT; escalas / altura y acceso en Q, BM y M). La UD (unidad de descontaminación masiva) se trata como H y la QR reúne las funciones de la Q y de la R. La S (ambulancia) solo tiene *Atendiendo*, porque está en espera por si hay un bombero lesionado, y la K y la J (comandancia) solo *Comunicaciones*, *Transporte* y *Logística*. Al darle a un Z o BT la función **PAP** o **PAS** aparece sola la pastilla amarilla junto al carro, salvo que ya haya una a menos de 30 m; si se le quita la función, la pastilla que se puso sola se va. Todos tienen un campo *Otra función* para anotar una que no esté en la lista o asignar a mano cualquiera de las anteriores. El panel también registra **quién está a cargo** y la **dotación** del carro al inicio y al final del incendio. Al elegir una función el carro pasa a *Trabajando*; al ponerlo en *Sin función* se le quita la función.
6. **Instalaciones y avisos.** En la vista **Territorio**: *Instalaciones* (PC, zona de espera E, ACV, PAP, PAS, piscina y **grifo**: uno puesto a mano, por ejemplo si no aparece en el mapa de Aguas Andinas; da 1.500 L/min y se puede marcar sin agua), *Accesos*, *Pitones*, *Abastec.* y *Calle cortada*. Un grifo pasa a *en uso* al conectarle una manguera; clic en un grifo abre un menú de íconos: sin agua y Street View. RIT con la compañía a cargo y MAYDAY van en la vista Estructura.
7. **Armar el abastecimiento.** Dibujar *Abastec.* desde el grifo pasando por cada carro, y *Pitones* desde el carro hasta la punta: las mangueras quedan **conectadas** a lo que tocan, y una línea que sale de la punta de otra crea un manifold, gemelo o trifurcación. El botón **Trenes** (`J`) muestra cada tren de abastecimiento en su color y en un esquema (ver 3.4).
8. **Mostrar.** *Imagen* para copiar o descargar el croquis, y pantalla completa para la pantalla grande del PM.
9. **Llevar a terreno.** Un ayudante escanea el QR y se lleva una copia editable al celular. Al volver, *Cambios* muestra qué se modificó.
10. **Pasar el croquis al puesto de mando.** Si el croquis se empezó en un teléfono, al llegar el puesto de mando: en el teléfono *Compartir → Pasar al computador (QR)* y en el computador *Compartir → Recibir desde un teléfono*, apuntando su cámara a la pantalla del teléfono. Llega todo, con la hora del fuego.
11. **Enviar un escenario.** *Compartir → Enlace para seguir editando* genera un link con el escenario completo para mandarlo por correo o mensajería; quien lo abre lo ve tal cual y sigue editándolo en su computador.

---

## 3. Funcionamiento

### 3.1 Carros (piezas)

| Código | Tipo | Color de la pieza |
|---|---|---|
| `B` | Bomba | rojo |
| `BX` | Bomba 4x4 | naranja |
| `BM` | Bomba con escala telescópica | rojo oscuro |
| `BT` | Bomba tanker | frambuesa |
| `Q` | Porta escala | amarillo |
| `M` | Escala mecánica | café |
| `R` / `RX` | Rescate / rescate especializado | azul / celeste |
| `QR` | Porta escala y rescate | dorado |
| `H` | Hazmat | verde |
| `UD` | Unidad de descontaminación masiva | verde claro |
| `Z` | Camión cisterna | turquesa |
| `K` / `K-3` / `J` | Comandancia / puesto de mando móvil / comandancia | morado / amarillo / violeta |
| `X` | Telecomunicaciones, logística e investigación de incendios | gris |
| `S` | Ambulancia | blanco |

- **Carros de apoyo de otros cuerpos:** se aceptan con sufijo (`Z-3Ñ` = 3ª Cía. de Ñuñoa, `B-4QN` = Quinta Normal).
- **Salida:** cada pieza indica si llegó en el **despacho inicial**, en la **1ª a 6ª alarma** o **sin alarma** (salida individual); se cambia con un clic en su etiqueta en la lista de carros.
- **Panel del carro:** estado, una o varias funciones, quién está **a cargo** y la **dotación** al inicio y al final (bomberos en el carro). Estos datos alimentan los formularios SCI-211 y la Planilla A del DPOCI.
- **Colores y funciones:** se editan en *Ajustes*.
- **Funciones RAVES:** los carros de altura (Q, BM, M y MX) solo ofrecen las funciones del POE de posicionamiento del material mayor de altura, en su orden de prioridad: **R**escate, **A**cceso / escape, **V**entilación, **E**xtinción y **S**tand by, más *Iluminación* y *Corte de propagación*. La QR suma además las del rescate (RIT y ByR). Cualquier otra se puede escribir a mano en *Otra función*.

#### Tamaño real de los carros

Al acercar el mapa (cuando un carro mide en pantalla más que su ficha), cada carro se dibuja **a su tamaño real**, como un rectángulo con la cabina más oscura adelante y su código adentro. Así se ve si caben dos carros en la misma cuadra o en la misma vereda. Al alejar el mapa vuelven a ser fichas.

| Carros | Medida (ancho × largo) | Como el |
|---|---|---|
| B y demás bombas (BX, BT…), R, RX, H, RH y Z | 2,5 × 9,5 m | B-13 |
| BM, Q y QR | 2,5 × 12 m | BM-13 |
| M y MX | 2,5 × 14 m | MX-13 |
| S, X, K, J y el resto | 2 × 6 m | una camioneta |

- **Rumbo:** al ubicarlo, el carro queda paralelo al borde más cercano de una estructura (a menos de 30 m); si no hay, toma el rumbo del último carro girado. Se gira en su panel (*Orientación*: ⟲ 15°, ⟳ 15°, ⟳ 90°, *Dar vuelta* y *Alinear con la estructura*) o con las teclas `,` y `.` con el carro seleccionado.
- **Espacio de trabajo del material mayor de altura (Q, BM, QR, M y MX):** el doble de ancho (patas extendidas) y **10 m libres detrás** (radio de trabajo del POE PMMA). Se ve como un borde punteado morado al pasar el mouse sobre el carro, al seleccionarlo o mientras se arrastra cualquier carro. Si un carro queda adentro, la app avisa y el espacio se marca en rojo hasta que se despeje.

#### Control de agua (estanques y caudal)

Siempre activo en **Jugar en solitario**; en un incidente real o en el modo estudio se enciende en *Ajustes → Control de agua*. Sirve para que el ejercicio no permita sacar líneas sin límite:

- Cada bomba tiene **estanque** y **capacidad de bomba**: B 3.000 L y 3.000 L/min · BX 2.500 L y 2.000 L/min · BM 2.000 L y 3.000 L/min · BT 10.000 L y 3.000 L/min · Z 15.000 L y 1.500 L/min. Los demás carros no bombean.
- Cada **línea de ataque gasta** según su diámetro: 38 mm 350 · 45 mm 450 · 52 mm 500 · 70 mm 900 L/min · monitor 1.900 L/min (sin diámetro en el rótulo cuenta como 52 mm). Tiene que estar **conectada a un carro** (o a una división) para tener agua.
- El agua **entra** por las líneas de abastecimiento desde un grifo (1.500 L/min; 0 si está marcado sin agua) o desde otro carro, limitada por la manguera: 75 mm 1.200 · 110 mm 2.500 · LDH 125 mm 4.000 L/min. Las divisiones y manifolds reparten lo que les llega.
- Si sale más de lo que entra, el **estanque baja**: la pieza muestra una barrita (azul, ámbar, roja) y el panel del carro dice cuánto entra, cuánto sale y en cuántos minutos se vacía. Al 25 % y al quedar vacío se anota en la bitácora.
- Con el estanque vacío, las líneas reciben solo lo que entra, repartido entre todas. Bajo el 60 % de su caudal quedan **sin presión**: se ven grises con el rótulo *sin agua* y en solitario **no cuentan** para los eventos ni la evaluación.
- **Matrices de agua:** varios grifos salen de la misma cañería bajo la calle y se reparten su caudal. Con *Instalaciones → Matriz de agua* se dibuja la matriz a lo largo de la calle y en su panel se elige el diámetro (75 a 400 mm, o *No sé*, que se toma como 150 mm). Cada grifo queda unido a la matriz más cercana a menos de 15 m. La matriz da en total, aprox. a 2 m/s: 75 mm 500 · 100 mm 950 · 150 mm 2.100 · 200 mm 3.800 · 250 mm 5.900 · 300 mm 8.500 · 400 mm 15.000 L/min. Si sus grifos en uso piden más, cada uno entrega solo su parte (el panel muestra el porcentaje), la matriz se ve en rojo y queda anotado en la bitácora. Sin matriz dibujada, cada grifo da sus 1.500 L/min como antes. No hay un mapa público de las matrices: se dibujan las que conozca la compañía.
- Son valores aproximados; una plantilla puede cambiarlos (`"agua": {"pump": {...}, "line": {...}, "hose": {...}, "grifo": 1500, "matriz": {"100": 950}}`).

#### Personal: dotación, equipos y disponibles

Cada carro tiene su *Dotación* (inicio y final). Los equipos (líneas de ataque, ByR, RIT, escalas, ventilación, evacuación, remoción y especialidades) tienen un campo **Bomberos en el equipo** con un valor por defecto (2; RIT y especialidades 4) que se ajusta con − y +. Si el rótulo del equipo nombra un carro (`B-9`, `52 mm · B-2`), esos bomberos se descuentan de su dotación. En *Carros → En escena* aparece el resumen **👥 bomberos · en equipos · disponibles**, y el panel de cada carro muestra en qué equipos está su gente y cuántos le quedan (en rojo si asignaste más de los que tiene). Solo cuenta la gente de los carros **ya ubicados en el mapa**: los que vienen en camino o esperan en *Por ubicar* no suman. Las ambulancias (S), los carros X y los cisternas (Z, que solo llevan conductor y operador, ambos ocupados en el carro) no suman al personal: hacen labores propias.

#### Pauta de despacho

En *Carros despachados* aparece una franja **Pauta** que compara los carros del croquis con lo que corresponde según la pauta de despacho del CBS (OD 165, 166 y 167/2026) para los llamados estructurales 10-0:

- **Clave:** se toma del despacho pegado (`10-0-1`, `10-0-2-3`…) o del título; también se elige en el detalle.
- **Fuego confirmado:** se da por confirmado con una alarma, un foco o un área de fuego en el croquis; se puede marcar o desmarcar a mano. Con fuego, el 10-0-1 se completa a 3B + 2Q + 1M + 1Z (el 10-0-2, además, 1R).
- **Alarmas:** cada una exige su total acumulado (1ª: 5B + 2Q + 1M + 1H + 1R (RIT) + 1BT (PAS) + 1S + K-3; 2ª suma el SAAC = BT + BX + 2Z; y así hasta la 6ª).
- La franja dice **✓ completa** o **falta …** (por ejemplo *falta 1 R (RIT), 1 K-3 (PCA)*); con un clic se ve la tabla por función con los carros que cumplen cada una. Los reemplazos equivalentes se cuentan solos (BX/BM por B, RX por Q o R, X-2 por K-3). No cuentan los retirados ni los que no pueden cumplir.

### 3.2 Estados

| Estado | Cómo se ve | Equivale en la pizarra a |
|---|---|---|
| Sin función | Pieza con **✕** | Carro con X |
| Trabajando | Pieza limpia, con su función (ataque, corte de propagación, abastecimiento, búsqueda y rescate, ventilación…) | Carro con su tarea anotada |
| No puede cumplir | Pieza con **✕** | Carro con X |
| Retirándose | Pieza con **◯** | Carro en círculo |
| Retirado | Pieza gris y tachada (se puede ocultar del mapa en *Ajustes*) | Carro borrado |

La barra superior resume la escena: cuántos están en escena, trabajando, sin función, retirándose y por llegar.

### 3.3 Dos vistas: Territorio y Estructura

| | Territorio (escala urbana) | Estructura (escala del edificio) |
|---|---|---|
| Para qué | Despliegue en la manzana: dónde está cada carro y cómo llega el agua | Qué pasa dentro del edificio afectado |
| Herramientas | Zonas, instalaciones (PC, E, ACV, PAP, PAS, piscina), accesos, pitones, abastecimiento, calle cortada | Zonas (con colapso y muro con riesgo), humo, foco, equipos (pitones, RIT, ventiladores, escalas, ByR, evacuación, remoción), víctima, MAYDAY |
| Lo de la otra vista | Oculto, incluidos el foco, el RIT, las notas y el MAYDAY resuelto que están dentro del edificio o asignados a un piso (afuera se siguen viendo; el MAYDAY activo y las víctimas confirmadas se ven siempre) | Atenuado (carros e instalaciones al fondo) |
| Zoom | Se aleja solo para ver la manzana | Se acerca solo a la estructura |

Se cambia con las pestañas sobre el mapa o con `Tab`. La imagen exportada indica en qué vista se hizo. Estructura, **líneas de ataque**, trazo, texto y lados A–D están en ambas. En Territorio las líneas de ataque se ven sin rótulo ni tipo de pitón: alejando el mapa se sigue viendo dónde hay líneas y cuántas.

Los **rótulos de las estructuras** (por ejemplo *Casa incidente · adobe*) aparecen solo al pasar el mouse sobre la estructura o con ella elegida, para que no tapen el mapa.

#### Edificios de varios pisos

El mapa muestra la planta (el techo), así que los pisos se resuelven como en la pizarra:

| Pieza | Cómo funciona |
|---|---|
| Pisos de la estructura | En su panel: pisos (1–99) y subterráneos |
| Piso de cada elemento | Víctimas, foco, MAYDAY, RIT, texto, fuego, humo, colapso, muro y líneas de ataque tienen botones de *Piso* (S1… P1, P2… Techo). En el mapa llevan la etiqueta `P2`, `S1` o `Techo` |
| Columna de pisos | Junto al edificio, en la vista Estructura. El encabezado dice a qué estructura corresponde (*Pisos · Casa incidente*) y al pasar el mouse sobre el cuadro la estructura se resalta en amarillo en el mapa. Una fila por piso con **íconos** de lo que pasa en él: llama (fuego), nube (humo), víctima con su cantidad, línea con flecha (líneas trabajando, con cantidad), ventilador azul (inyecta) o gris (extrae), exutorio, triángulo (riesgo de colapso), pastilla RIT, escalas, ByR, remoción y especialidades (USAR, HazMat, GRIMP), víctimas rescatadas en verde, el texto de las notas de ese piso (por ejemplo *Red seca rota*) y pastilla MAYDAY. El **piso fuego −2** se marca solo con la etiqueta `F−2`: ahí se conecta la línea que sube al piso del fuego y espera el RIT. En edificios altos la lista se desplaza con la rueda del mouse y el botón ⤢ la abre completa; al abrirse muestra el piso con fuego. El botón del embudo deja solo los pisos con algo (los demás se resumen como `⋮ 5 pisos`) |
| Mover la columna | Se arrastra desde su encabezado negro y queda en ese lugar respecto del edificio, aunque se cambie de vista o de zoom; doble clic en el encabezado la devuelve a su lugar |
| Ver un piso | Clic en una fila: todo lo que está dentro del perímetro del edificio y no es de ese piso se atenúa, incluidos pitones, mangueras y accesos sin piso (de una línea que entra desde la calle solo se atenúa el tramo de adentro) (lo de afuera y la vista Territorio no cambian; un MAYDAY activo nunca se atenúa) y lo que se agregue dentro del edificio queda en ese piso. *Ver todos* vuelve a mostrar todo |

La copia de terreno por QR, el respaldo `.json` y la imagen exportada incluyen los pisos.

#### Planos de la estructura (PDF o imagen)

En el panel de la estructura, **Importar plano (PDF o imagen)** carga un plano: una foto del plano de evacuación, un escaneo o un PDF. Si el PDF tiene varias páginas, se elige cuál.

- **Alinear por puntos:** se toca un punto reconocible en el plano (esquina, acceso, pilar) y el mismo punto en el mapa. Con 2 puntos el plano se escala, gira y mueve; con 3 o 4 se corrige también la deformación de una foto tomada de lado. *Deshacer punto* y *Cancelar* dejan todo como estaba.
- **Opacidad:** deslizador ◐ para ver el plano sobre el satélite.
- **Recortar a la estructura** (activado por defecto): el plano se ve solo dentro del polígono de la estructura. Mientras se alinea se ve completo.
- **Piso:** cada plano va asignado a un piso o subterráneo y se ve al elegir ese piso en la columna de pisos (vista Estructura). *Sin piso* lo muestra siempre.
- La imagen queda guardada solo en el aparato que la importó (no viaja por el lobby; los demás ven el aviso). Va incluida en el `.json` exportado.

#### Propagación vertical de un foco

En el panel de cada **foco** (marca Fuego) y de cada **Área fuego** se puede marcar una o varias direcciones: **↓ Hacia abajo** (fall down), **↑ Hacia arriba** (por ejemplo, por la ventana al piso superior o por ductos) y **↔ Mismo piso** (hacia otras piezas). También está **▣ Confinado**, cuando el fuego está contenido y el equipo espera para ingresar. Se ven como flechas o como "CONFINADO" bajo la llama en el mapa, como íconos en la fila del piso en la columna de pisos y como una anotación en la bitácora.

#### Grabación del incidente y modo estudio

Las herramientas de capacitación (fases, reloj de ejercicio, barra de estudio) no aparecen durante un incidente: están dentro de Menú → *Modo estudio*. Lo único que queda a mano en la operación es *🏁 Incendio finalizado*.

- **Grabación automática.** Durante un incidente, Croquis guarda cada cambio con su hora: carros, zonas, marcas, propagación, mangueras, bitácora, título, alarma y viento. Solo guarda lo que cambia, así que pesa poco. Con eso se puede reconstruir el croquis en cualquier minuto. La grabación viaja en el `.json` exportado.
- **🏁 Incendio finalizado** (clic en *Hora* o *Tiempo*). Detiene el contador, que queda en verde con la duración, y sella la grabación. *Reabrir incidente* la reanuda.
- **Proponer fases desde la grabación** (Menú → *Modo estudio* → *Fases del escenario…*). Crea fases en los momentos clave: cambios de alarma, entradas críticas de la bitácora, 7-0, confinado, extinto, cada 15 min como mínimo y el final.
- **Modo estudio** (Menú → *Modo estudio*, con un escenario cargado):
  - El croquis compartido pasa a ser la **práctica**: el mapa, un ícono de fuego en el llamado y los carros del **1er despacho** por ubicar. El reloj parte en cero. La **hora** que se ve (en ámbar, para todos los jugadores) es la del incidente real, por ejemplo 04:16 en la Vega, y todo lo que se anota queda con esa hora.
  - **Empezar a los N minutos:** al iniciar, o desde el menú del reloj → *Reiniciar la práctica desde el minuto*, la práctica parte con lo que había en el incendio real en ese minuto: carros, zonas, mangueras y bitácora, con las horas ajustadas al reloj de la práctica. El reloj sigue desde ese minuto. Las alarmas que ya habían salido en el real quedan como despachadas.
  - El escenario real queda solo en el aparato del host y no viaja por el lobby.
  - **Barra de estudio** (arriba a la derecha, solo para el host):
    - **Central:** botones para despachar cada alarma con los carros reales. Los carros aparecen por ubicar para los estudiantes, y el botón indica en qué minuto salió esa alarma en el incidente real.
    - **Práctica / Real:** con *Real*, el host ve el incendio real en el mismo minuto transcurrido. Es solo lectura, se ve con borde rojo y la vista avanza sola con el reloj. El menú es el mismo que en la práctica: desde ahí se puede salir del modo estudio, exportar o abrir otro croquis (en esos casos vuelve primero a la práctica).
    - **Deslizador del real:** en la vista real eliges cualquier minuto del incendio real sin esperar. **● En vivo** vuelve a seguir el reloj del ejercicio.
  - **Salir del modo estudio:** el mismo ítem del menú pasa a decir *Salir del modo estudio…* y recupera el escenario real.
  - **Reiniciar la práctica desde un minuto** está en la sección *Modo estudio* del menú del reloj.
  - **Jugadores ven el real** (interruptor en el menú, solo durante el estudio): los jugadores dejan de ver la práctica y ven el incendio real en el minuto en que va el ejercicio, en modo solo lectura y con un aviso rojo; se actualiza cada 20 s. Al apagarlo vuelven a su práctica tal como la dejaron. El instructor sigue viendo lo suyo.
  - El real se arma con la grabación del escenario o, si no tiene, con sus fases.
  - **Solo instructor y jugadores.** En estudio no hay niveles: todos los jugadores tienen las facultades del nivel 3 sobre la práctica. El link del lobby lleva `&e=1` y el formulario de unión no pregunta nivel. Si alguien había entrado como nivel 1 o 2, sube solo a jugador.
  - **Formularios SCI y planillas:** los jugadores los ven en blanco al inicio y se llenan con lo que van agregando a la práctica. Nunca ven los del real.
  - **Pasar host** queda desactivado mientras dura el estudio.
  - **Hablar como:** en el chat, el instructor puede escribir con otro nombre, como *Central*, *Oficial a cargo B-4* o el que escriba. Los jugadores ven el mensaje con ese nombre. Solo el instructor ve una marca 🎭 *tú* en esos mensajes.

#### Capacitación: fases del escenario y reloj de ejercicio

- **Fases del escenario** (Menú → *Modo estudio* → *Fases del escenario…*). Cada fase guarda una copia completa del croquis (carros, zonas, mangueras, marcas y bitácora) con la hora del incidente en ese momento. Con la barra ◀ ▶ que aparece sobre la barra inferior, el instructor avanza o retrocede entre fases. En el lobby, todos ven la fase que elige el host. Las fases viajan en el archivo `.json` y en el link del escenario.
- **Controles del reloj en modo estudio:** junto a *Hora* y *Tiempo* aparecen, solo para el instructor, controles como los de una repetición: retroceder 1 min, ▶ / ❚❚, adelantar 1 min y velocidad 1×, 2×, 4× u 8×. El menú del reloj (clic en *Hora* o *Tiempo*) tiene una segunda sección *Modo estudio* con los mismos controles, más −5 y +5 min. En la vista *Real*, *Hora* y *Tiempo* se ven en rojo y muestran el minuto del real que se está mirando.
- **Reloj de ejercicio** (clic en *Hora* o *Tiempo*; solo aparece en modo estudio o si quedó activo al recorrer fases). La hora y el contador siguen al incidente simulado: *Partir en cero* (desde el inicio, en pausa), *Pausar / Reanudar*, *−5 / +5 min* y *Volver a la hora real*. Mientras está activo, la hora se ve en ámbar y todo lo que se anota queda con la hora del ejercicio. Al ir a una fase, el reloj queda en la hora de esa fase y en pausa.

#### Jugar en solitario

*Menú → Capacitación → Jugar en solitario…* abre una **plantilla de escenario** que corre sola con el reloj, sin instructor:

- La Central despacha y cada carro **llega a su hora** (aparece en *Por ubicar*, con aviso); la barra naranja muestra los que vienen *en camino*.
- **Parte en la llegada del primer carro:** al pulsar *Empezar*, el reloj salta al minuto en que llega el primer carro del despacho, para no esperar en blanco; los avisos anteriores (por ejemplo, lo que informa el propio recinto) aparecen de inmediato. Una plantilla puede partir desde el llamado con `"desdeLlegada": false`.
- **Despacho según la pauta del CBS** (OD 165, 166 y 167/2026): el llamado 10-0-1 sale con 2B + 1Q. Al **confirmar fuego** (botón 🔥 de la barra o al marcar el foco en el mapa, como en la evaluación inicial) la Central completa a 3B + 2Q + 1M + 1Z, con la tercera B alimentando a la M. **Pedir alarma** completa el total acumulado de la 1ª, 2ª o 3ª Alarma de incendio (1ª: 5B + 2Q + 1M + 1H + 1R (RIT) + 1BT (PAS) + 1S + K-3; la 2ª completa el SAAC; la 3ª suma otra M con su B), contando lo que ya se despachó. Los carros llegan con su función de despacho (*Alimenta M-5*, *RIT*, *PAS*), cada uno a su hora.
- **Apoyos por clave:** si anotas en la bitácora una clave de material solicitado (*Claves…* o escribiéndola: `2-7`, `2-0 · 2`), la Central despacha esa unidad y llega en 7 a 13 min: 2-0 bomba, 2-1 porta escalas, 2-2 rescate, 2-3 ambulancia, 2-4 cisterna, 2-5 y 2-12 Haz-Mat/cascada, 2-7 mecánica, 2-9 brazo articulado, 2-13 rescate pesado, 2-15 bomba tanker, 2-16 ventilación de gran caudal; también 1-6 (Comandante de Guardia), 1-9 (USAR), 1-10 (Haz-Mat) y 1-15 (SAAC: BT + BX + 2Z). Un número suelto en el detalle pide varias. **6-6** hace que lleguen más voluntarios. Los servicios externos (1-0 Carabineros, 1-1 apoyo aéreo, 1-2 SAMU, 1-3 emergencia comunal, 1-4 empresa —con su nombre: *1-4 Enel*—, 1-5 CONAF, 1-7 Capitán de Guardia, 1-8 investigación, 1-11 unidad canina, 1-16 GRIMP) se confirman por radio con su tiempo estimado, aparecen en *En camino* y avisan cuando llegan. Si no quedan unidades propias, llega una de otro Cuerpo (sufijo QN). Los códigos de las unidades de apoyo son ilustrativos.
- **Dotación al azar:** cada carro llega con entre 1 y 8 bomberos (S, X y Z no llevan conteo) (queda en *Dotación* del panel del carro). Desde que se da la Alarma de incendio siguen llegando voluntarios en particular, de 1 a 3 cada pocos minutos (más seguido con 2ª y 3ª alarma), que se suman a un carro en el lugar; queda anotado en la bitácora y la barra muestra el total 👥 en el lugar.
- Lo que informan la Central, los vecinos o los oficiales llega por **radio 📻**: el último mensaje queda en la barra naranja (el más nuevo parpadea, los críticos con borde rojo), suena un aviso (🔔/🔇 para silenciarlo) y todo queda en la bitácora: humo, víctimas reportadas, propagación, colapsos, cambios de viento.
- **Cada cosa que aparece va en un piso:** el escenario la deja en un piso fijo (los medidores en el 1, el humo del entretecho en el techo) o sorteado en cada partida (`"piso": "azar"` o una lista como `["1","2","T"]`), así que una víctima, unos cables chispeando o un MAYDAY pueden estar en otro piso cada vez; se ve en la columna de pisos y en el mapa.
- **Pasos guiados:** una plantilla puede mostrar un paso (🎓) que queda fijo en la barra y avanzar solo cuando el jugador hace lo que pide (`espera`, `despues`), en vez de por minuto.
- **Decisiones por radio:** algunos escenarios preguntan (❓ en la barra) con opciones y un plazo; la respuesta cambia lo que pasa después y queda en la bitácora.
- **Importa dónde pones los equipos:**
  - **Víctimas:** el ByR tiene que estar en la estructura y en el piso de la víctima; desde que llega busca ~2 min (más si tiene menos de 2 bomberos) y de esa hora depende si sale consciente o inconsciente; en otro piso avisa *"revisamos el P1: no hay nadie"*; si nadie llega a tiempo, la encuentran sin signos vitales. Un equipo que pasó su tiempo de ERA deja de contar.
  - **Colapso y MAYDAY:** antes del colapso hay aviso (*crujidos*). Solo hay MAYDAY si al colapsar queda alguien debajo: un equipo con ERA o un pitón dentro del área que cae; el MAYDAY aparece donde estaba ese equipo, en su piso.
  - **RIT:** si estaba establecida antes del MAYDAY entra de inmediato y lo saca en ~2 min; armada después, ~4 min; con menos de 4 bomberos, +2 min; ubicada en la estructura y el piso del MAYDAY, −1 min. Sin RIT, otra cuadrilla lo saca a los 6 min.
- **Algunos eventos dependen de lo que hagas**: sin una línea a tiempo el fuego crece, sin ByR la víctima no sale, sin línea en la colindante el fuego pasa por el entretecho, sin RIT un MAYDAY dura más.
- El reloj se pausa o acelera con los controles junto a la hora.
- Al terminar (o con *Terminar*) aparece una **evaluación** con los puntos clave cumplidos ✓ y no cumplidos ✗; las ✗ se pueden anotar como lecciones aprendidas. El croquis queda como terminó, y la grabación permite revisarlo.

**Tutorial: 10-0-1 · Tienda en Las Ñipas, Vitacura** (aparece primero en la lista). Una casa de dos pisos convertida en tienda, sola en su terreno y con calles anchas: un incendio chico para aprender a usar la app. Un recuadro amarillo 🎓 en la barra dice qué hacer y **espera a que lo hagas** antes de pasar al siguiente paso (13 en total). Con **◀ ▶** en el recuadro se vuelve a leer un paso anterior sin perder el actual: ubicar el carro, marcar el foco (fuego confirmado), dibujar la estructura y sus pisos, armar el PC, tender la línea de ataque, entrar con ERA, abastecer desde el grifo, buscar a una persona en el 2° piso con un ByR, ACV y SAMU (1-2), ventilar, hacer un relevo y dar el foco por extinto. La dirección es real; el incendio y los tiempos son ficticios o aproximados. El botón **▴** achica la barra del solitario para ver el mapa.

Plantilla incluida: **10-0-1 · Casa de adobe subdividida · Barrio Yungay** (ficticia, unos 35 min). Casa de un piso con altillo y 8 piezas arrendadas, entretecho común con las vecinas y un taller de muebles al lado. La composición del despacho sigue la pauta vigente; los carros son los que suelen acudir al sector y los tiempos son aproximados. Las plantillas son archivos `.json` en `escenarios/` (o se abren desde archivo), con el estado inicial, el despacho por alarma, los eventos con su minuto y sus condiciones, y la evaluación.

Segunda plantilla: **10-0-3 · Hospital del Tórax · oxígeno y gas licuado** (Instituto Nacional del Tórax, José Manuel Infante 717, Providencia; unos 32 min). Basada en el simulacro anual del hospital, jugada como incendio real: amago en una sala del 3er piso alimentado por oxígeno de red, una TENS con quemaduras, un paciente con ventilación no invasiva que no salió (3° o 4° piso), y una matriz de GLP rota en el patio de servicio a unos 35 m del estanque de oxígeno líquido. El hospital tiene su propio SCI: su jefe de seguridad busca tu PC (comando unificado) y te pide **decisiones por radio**, que se responden con botones en la barra naranja antes de un plazo (si no respondes, decide el hospital): qué hacer con la válvula de oxígeno de la zona, si cortar el gas general y cómo seguir la evacuación (horizontal, vertical o total). Cada respuesta tiene consecuencias: oxígeno abierto propaga el fuego, cerrarlo de golpe descompensa pacientes, bajar a todos ocupa bomberos, y sin Haz-Mat ni zona de exclusión la nube de GLP se enciende. Los contornos de los edificios son los de OpenStreetMap; el interior y los hechos son ficticios.

#### Edificios de altura (POE-EFEA)

Con un despacho `10-0-2`, o una estructura de **4 o más pisos**, la app aplica el POE-EFEA (ODD 21-07-16). En el panel de la estructura se puede apagar.

- **Funciones pre-asignadas por orden de llegada.** Cada carro que llega (se ubica en el mapa o informa 6-3) recibe la función del POE si no tenía otra, y queda anotado en la bitácora:

  | Llega | Función |
  |---|---|
  | 1ª bomba (B/BX) | Red seca · Ataque |
  | 2ª bomba | Alimenta a la 1ª · Respaldo |
  | 3ª bomba | Alimenta a la 1ª mecánica · Control de lobby · Ventilación |
  | 4ª bomba | Corte de propagación (armada alternativa) |
  | 5ª bomba | Alimenta a la 4ª · Respaldo |
  | 1er portaescalas (Q) | Rescate |
  | 2º portaescalas | Iluminación (red inerte) |
  | 1ª y 2ª mecánica (M/MX) | Rescate |
  | 1er rescate (R/RX) | RIT (releva a la del 1er portaescalas) |
  | 1er cisterna (Z/BT) | Abastecimiento (a la 2ª, 3ª o 5ª bomba, según el CI) |

  Si la bomba llega antes que el carro al que alimenta, queda *Alimenta mecánica* y se completa con el código cuando ese carro llega. Las funciones se cambian a mano como siempre. En el lobby las asigna el host.
- **Control del lobby.** En el panel de la estructura: sala de control, ascensores bloqueados, suministros, contabilidad del personal, red seca alimentada con gemelo invertido y ventilación positiva de la caja de escaleras. Cada casilla guarda la hora y se anota en la bitácora.
- **Más de 30 pisos.** Aviso en el panel y en la bitácora: alimentar a más de 17 bar (250 psi), despejar 30 m alrededor de la línea, amarrar la manguera a la red seca y sacarla por el lado contrario al operador.
- El piso de espera (fuego −2) ya se marca solo en la columna de pisos.

### 3.4 Herramientas del croquis

La barra lateral va en tres secciones, de arriba abajo: **zonas, trazo, texto y punto de interés**; **fuego y humo** (solo en Estructura); y **equipos, instalaciones y lo demás**. *Zonas* y *Equipos* se abren como nodos alrededor del botón (como el menú del grifo) e *Instalaciones* como lista; al pasar el mouse se abren y **quedan abiertos** hasta elegir una opción, cerrar con la ✕ o `Esc`, hacer clic fuera o tomar otra herramienta. Al tomar otra herramienta también se cierra el panel de lo que estaba seleccionado.

| Herramienta | Tecla | Vista | Qué dibuja |
|---|---|---|---|
| Mover | `V` | ambas | Seleccionar y mover piezas y marcadores |
| Zonas → Estructura | `E` | ambas | Polígono del edificio con lados A–D automáticos: desde el centro se proyectan en sentido horario cada 90° (A al frente, luego B, C y D) y cada letra queda dentro del perímetro, donde ese rayo toca el borde. **Estructuras contiguas** (que se tocan o quedan a menos de 2 m, como las casas de una manzana) forman una sola zona de trabajo: cada una tiene su propio panel (pisos, rótulo, columna de pisos) y un tono de amarillo levemente distinto para diferenciarlas, pero comparten los lados A–D, calculados sobre toda la zona. Una estructura nueva dibujada junto a una zona que ya tiene frente se suma sola, sin volver a preguntar el lado A; si se borra la que tenía el frente, otra de la zona lo hereda. Para cambiar el frente: panel de la estructura → *Elegir frente (lado A)* |
| Estructura → Ver en 3D | — | ambas | En el panel de la estructura, *Ver en 3D (Google Earth)* abre Google Earth en 3D mirando la fachada del lado A, para revisar techos, desniveles y patios de luz. Además descarga *estructura-croquis.kml*, un ancla visual: el perímetro de todas las estructuras del croquis en líneas finas de su tono de amarillo (solo las aristas, sin relleno, para no alterar el color del 3D), un poco por sobre su techo (según sus pisos, con margen para techos inclinados) para que no quede tapado por el modelo 3D, las áreas con fuego en rojo sobre el techo, la ZRM (si está marcada) en rojo sobre la calle y las letras de los lados. En Google Earth se abre con *Archivo → Abrir archivo KML local* (`Ctrl`+`I`); en el teléfono, tocando el archivo en *Descargas* y eligiendo Google Earth. En el menú ⋯, *Abrir esta zona en Google Earth (3D)* abre lo que se ve en el mapa |
| Zonas → Área fuego | `F` | ambas | Zona con fuego, achurada en rojo. En su panel, **Propagación del fuego**: una o varias direcciones (N, NE, E…) hacia donde avanza. Se dibujan como flechas anaranjadas gruesas que salen del área, quedan en la bitácora y en el resumen de amenazas. El fuego avanza con el flujo de los gases calientes: de alta a baja presión y de mayor a menor temperatura |
| Zonas → Humo | — | ambas | Zona de humo: polígono gris transparente con una flecha tenue que indica hacia dónde va el humo. Por defecto sigue al viento; en su panel se elige otra dirección |
| Zonas → Especial | — | ambas | Zona con **nombre, color y descripción** a elección. Propone **ZTP** (Zona de Triage Patrimonial, amarilla) y **ZAP** (Zona de Acopio de bienes Patrimoniales, azul) del POE de fuego en edificios patrimoniales, o cualquier otro nombre. El nombre se ve en grande al centro, en su color |
| Zonas → ZRM | `R` | ambas | Zona de resguardo de material mayor (ODD 093/2021, POE PMMA): roja semitransparente con borde rojo segmentado. Clic en los dos extremos de la fachada con riesgo de colapso y un tercer clic hacia la calle: la zona sale 1,5 veces la altura de la fachada y 45° hacia los costados. La altura y el lado se ajustan en el panel Si el edificio está **en esquina**, se dibuja una ZRM en cada fachada |
| Zonas → Colapso | `C` | Estructura | Zona de colapso |
| Humo | `U` | Estructura | Marcador de nube gris donde hay humo, con nota y piso (como el foco). Al marcarlo *ventilado* queda como un ícono chico de viento |
| Equipos → Ventiladores | `W` | Estructura | Ventilador que **inyecta aire** (azul) o **extrae humo** (gris), con flecha hacia donde va el aire (al ponerlo apunta solo hacia el edificio o hacia afuera), o **exutorio abierto** (salida de humo arriba de la caja de escala). Lleva piso |
| Zonas → Muro con riesgo | `M` | Estructura | Franja amarilla y negra sobre el muro con riesgo de colapso |
| Accesos | — | ambas (el botón está en Territorio) | Flecha cuyo cuerpo es una escala, con la punta verde, del carro (Q, M, BM) o de la base de la escala hasta donde llega: escala de mano a una ventana, escala telescópica al techo o brazo con ascensor para evacuar (se detalla en el rótulo si hace falta). Queda unida al carro (lo sigue si se mueve). Parte *Sin piso*; con piso asignado aparece en la columna de pisos y, en Estructura, se ve al seleccionar ese piso || Accesos | — | ambas (el botón está en Territorio) | Flecha cuyo cuerpo es una escala, con la punta verde, del carro (Q, M, BM) o de la base de la escala hasta donde llega: escala de mano a una ventana, escala telescópica al techo o brazo con ascensor para evacuar (se detalla en el rótulo si hace falta). Queda unida al carro (lo sigue si se mueve). Parte *Sin piso*; con piso asignado aparece en la columna de pisos y, en Estructura, se ve al seleccionar ese piso Una línea de ataque que parte desde la **punta verde** de la escala de un Q, QR, BM, M o MX queda conectada a ese carro: recibe el agua que le llega al carro (por ejemplo, un B que alimenta al Q), sigue a la punta si se mueve la escala y en los trenes cuenta como pitón del carro (*escala Q-8 → pitón*). |
| Pitones (en Territorio) / Equipos → Pitones (en Estructura) | `L` | ambas | Del carro al pitón. La punta es el pitón: flecha llena (manual), doble (monitor) o hueca (espuma). Diámetro de 38, 45, 52 o 70 mm y color a elegir |
| Foco | `1` | ambas | Llama en el punto de origen. Al marcarlo *extinto* queda como un ícono chico de mecha recién apagada |
| Víctima | `X` | Estructura | Víctima confirmada con cantidad; al marcarla *rescatada* queda como un punto verde chico. Su panel registra para el SCI-207 nombre, sexo, edad, clasificación por color (rojo, amarillo, verde, negro), traslado y hora del traslado (automática), por cada víctima del marcador |
| MAYDAY | `5` | Estructura | Pastilla roja de MAYDAY en el lugar del bombero. Al marcarlo *resuelto* (bombero fuera) queda como una pastilla verde chica `✓ MAYDAY`, sin pulso |
| Equipos → RIT | `6` | Estructura | Pastilla verde con la compañía a cargo (se escribe) y piso |
| Equipos → Escalas | — | Estructura | Escala negra sobre fondo gris donde está apoyada; lleva compañía o carro y piso |
| Equipos → ByR | — | Estructura | Búsqueda y rescate: hacha y halligan cruzados; lleva compañía y piso |
| Equipos → Evacuación | — | Estructura | Figura humana verde sobre fondo blanco, como el letrero de salida de emergencia. A diferencia de ByR, el equipo va a un lugar ya conocido y solo ayuda a salir a las personas; lleva compañía y piso |
| Equipos → Remoción | — | Estructura | Remoción (gancho tipo New York hook); lleva compañía y piso |
| Equipos → ★ Especialidades | — | Estructura | **USAR** (búsqueda y rescate urbano: casco amarillo), **HazMat** (materiales peligrosos: rombo de colores), **GRIMP** (Grupo de Reconocimiento e Intervención en Medios Peligrosos: rollo de cuerda) y **Patrimonial** (unidad de salvamento patrimonial: armario cubierto a medias por una lona, como la que usaban los guardias de propiedad para proteger muebles); llevan compañía y piso |
| Puesto de Comando | `2` | Territorio | Rectángulo naranja con **PC** (estándar SCI) |
| Punto de interés | `I` | ambas | Círculo morado con una **i** y un texto de detalle, para marcar algo que no tiene otro ícono (un estanque de gas, un perro suelto, un acceso por pasaje). Lleva piso si está dentro de la estructura El texto aparece al pasar el mouse o con el punto elegido, para no tapar el mapa. En su panel, **✓ Resuelto** lo deja semitransparente con un ✓ (como una víctima rescatada) y lo anota en la bitácora. |
| *(todas las instalaciones)* | | | PC, E, ACV, PAP, PAS y piscina llevan un **detalle** opcional bajo el ícono, por ejemplo quién está a cargo; el ícono no cambia |
| PAP → PAS | | Territorio | En el panel del PAP se elige **a qué PAS abastece** (con un solo PAS se une solo). Una **línea punteada** une ambos con la distancia; sobre **2 km** la línea y el rótulo pasan a rojo con *+1 cisterna* (POE-SAAC). El panel del PAS muestra cuántos PAP lo abastecen |
| Zona de espera | `7` | Territorio | Círculo amarillo con **E** |
| ACV | `8` | Territorio | Círculo amarillo: área de concentración de víctimas |
| PAP | `9` | Territorio | Círculo amarillo: puesto de abastecimiento primario |
| PAS | `0` | Territorio | Círculo amarillo: puesto de abastecimiento secundario |
| Piscina | — | Territorio | Rectángulo azul con olas: estanque que alimenta a una BT o a un PAP |
| Grifo | — | Territorio | Círculo amarillo con G: grifo puesto a mano (*Instalaciones → Grifo*); funciona igual que los de Aguas Andinas |
| Conexión | — | ambas | Se crea sola al sacar una manguera desde la punta de otra: manifold, gemelo, trifurcación o unión (se fija en su panel) |
| Abastec. (línea de abastecimiento) | `B` | Territorio | Línea azul oscuro gruesa con flecha: grifo → Z, PAP o PAS → bomba; diámetro de 75 o 110 mm, o **LDH 125 mm** (manguera de 5" o más del POE-SAAC: se dibuja más gruesa y sale rotulada *LDH* en la Planilla B); queda conectada a cada grifo, carro o conexión que toca |
| Calle cortada | `Q` | Territorio | Franja roja y blanca sobre la calle |
| Trazo | `K` | ambas | Trazo punteado libre |
| Texto | `T` | ambas | Rótulo libre |

El **piso** de cada elemento se elige con botones *Sin piso · P1 · P2 … · Techo*; lo que se dibuja en Territorio queda *Sin piso*. En las notas de texto hay rótulos rápidos: *Red seca rota*, *Conectado red seca* (en qué piso se conectó el equipo de extinción a la red seca) y *Ascensor bloqueado*.

Mientras hay una herramienta elegida, el puntero lleva una **miniatura** de lo que se va a poner, para no perder de vista qué estaba seleccionado. En la vista Estructura, con un equipo o marcador elegido, **clic en un piso de la columna de pisos** lo pone en ese piso, al centro de la estructura. Vale también para *Pitones* y *Accesos*: queda un tramo corto en el centro, listo para moverlo o conectarlo.

Los marcadores (foco, humo, víctima, MAYDAY, RIT, texto e instalaciones) se ponen con clic en el botón y clic en el mapa, o **arrastrando el botón al mapa**, como los carros. Una vez puestos se mueven arrastrándolos.

Las medidas de mangueras y pitones van en milímetros, como en las guías de la Academia Nacional de Bomberos. Los croquis antiguos guardados en pulgadas se convierten solos al abrirlos (1½" → 38 mm, 2" → 52 mm, 2½" → 70 mm), y los pitones sueltos de versiones anteriores pasan a ser la punta de una línea corta. Las zonas de humo dibujadas como polígono pasan a ser un marcador de humo en su centro.

#### Mangueras conectadas

Las líneas de abastecimiento y los pitones quedan **conectados** a lo que se toca al dibujarlos: un grifo (pasa solo a *en uso*), un carro, un PAP, PAS o piscina, una conexión o la punta de otra manguera. El agua va del primer punto al último. Si se mueve un carro o una conexión, sus mangueras lo siguen.

- **Mangueras a mangueras.** Una línea que parte de la punta de otra crea una **conexión**. El tipo sale solo (manifold si le llega 75 o 110 mm o alimenta carros, gemelo con 2 salidas o si entran 2 y sale 1, trifurcación con 3) y se puede fijar en su panel, que muestra qué entra y qué sale. Ejemplos: 110 mm de la BT a un manifold que alimenta varios carros, o 70 mm a una trifurcación con varios pitones de 52 mm.
- **Cambiar una conexión.** Seleccionar la manguera → *Editar puntos* y arrastrar la punta sobre otro carro, grifo o conexión (o a un lugar vacío para soltarla). El panel muestra el recorrido, por ejemplo `Grifo → Z-3 → Manifold → B-14`, y el tren al que pertenece.
- Los croquis anteriores conectan solas las mangueras que ya tenían la punta sobre un carro o grifo.

#### Trenes de abastecimiento

![Recuadro de trenes: el Tren 1 sale de la BT-18 con PAP (alimentada por Z-2 y Z-2LG) hacia un manifold que reparte a la Q-7 y a la B-13, que arma un gemelo con dos pitones de 52 mm; el Tren 2 va de dos carros con grifo a la M-5 y su pitón](docs/trenes.png)

Todo lo que queda unido por mangueras, del grifo al pitón, es un **tren de abastecimiento** (al menos dos elementos de agua conectados: un carro suelto con su pitón no cuenta como tren). El botón **Trenes** de la barra inferior (o `J`) colorea cada tren con un color contrastante (solo mientras está activo) y abre un recuadro con un esquema por tren:

| En el esquema | Qué indica |
|---|---|
| Lectura | De izquierda a derecha: a la izquierda los **pitones** (con su diámetro, o *Monitor* / *Espuma*), luego el carro que los alimenta, el que alimenta a ese, y así hasta la fuente (BT, PAP/PAS, piscina, Z) |
| Ramas | El tronco sale de la derecha y se ramifica en cada manifold, gemelo o trifurcación; el grosor de cada tramo sigue el diámetro (110, 75, 52 mm) |
| Pastilla **G** | El carro está conectado a un grifo; gris y tachada si el grifo está *sin agua* |
| Pastilla **PAP** / **PAS** | Va solo en el carro que administra el PAP o PAS (el que tiene esa función o, si no, el más cercano que no sea Z) |
| Z *alimenta* | Los Z que descargan en ese carro aparecen anotados debajo de él con *alimenta*, no como pasos anteriores del tren (en la Planilla B: *Z-22 alim.*) |
| Encabezado del tren | Fuente del tren (grifos, cuántos sin agua, piscina) y resumen de pitones |

- **Clic** en un carro del esquema lo selecciona; **doble clic** centra el mapa en él. Clic en el resto del tren lo resalta en el mapa y atenúa los demás.
- El recuadro se mueve **arrastrándolo por su encabezado**; doble clic en el encabezado lo devuelve a su lugar.
- En el mapa, los carros de cada tren llevan un anillo de su color y los que no están en ningún tren se atenúan.
- La imagen exportada con la vista activa lleva la leyenda de trenes.

Sirve para manejar trenes independientes cuando los grifos no dan caudal (como en el incendio de la Vega Central), y para ir retirando máquinas una vez controlado el incendio dejando solo el suministro esencial para la remoción.

### 3.5 Mapa y datos externos

| Fuente | Qué aporta | Cuándo se consulta |
|---|---|---|
| Esri World Imagery | Imagen satelital | Al mover el mapa |
| Esri World Street Map | Mapa de calles (alternativa al satélite) | Al elegir *Calles* |
| Esri World Transportation | Nombres de calles y numeración sobre el satélite | Con *Nombres* activado |
| Nominatim (OpenStreetMap) | Búsqueda de direcciones | Al pulsar *Buscar* |
| Overpass (OpenStreetMap) | Ubicación exacta de un **cruce** de calles | Al buscar un cruce `Calle A & Calle B` |
| Aguas Andinas · *Ubicación de grifos* | Grifos de Aguas Andinas, Aguas Cordillera y Aguas Manquehue | Una vez por semana o desde *Menú → ⚙ Ajustes → Actualizar grifos*; quedan guardados en el navegador. El archivo pesa unos 3,4 MB y su servidor es lento: la primera carga puede tardar uno o dos minutos |
| [Open-Meteo](https://open-meteo.com/) | Viento: velocidad, dirección y ráfagas a 10 m, y a 80, 120 y 180 m para edificios altos (pronóstico de modelos meteorológicos) | Al ubicar el incidente y cada 15 min; se pide con coordenadas redondeadas a ~1 km |

**Street View:** el botón del monito (o *Menú → Street View* en pantallas chicas) pide tocar el punto del mapa donde quieres la cámara, como en Google Maps, y abre Street View ahí. *Cancelar* o `Esc` lo deja sin efecto.

Un grifo queda **en uso** solo cuando se le conecta una manguera, y vuelve a *sin uso* al borrar o mover esa manguera (ya no se marca en uso ni se desconecta a mano). Clic en un grifo y se abren alrededor de él, como nodos, botones grandes: **gota tachada** para marcarlo sin agua (gris con una raya roja; otro clic lo quita), **monito de Street View** para ver la esquina, y una **✕** pequeña para cerrar. También se cierra con Esc o con un clic en cualquier otra parte. Si un grifo marcado se arrastra para corregir su posición, la original queda en gris semitransparente unida a la nueva por una línea punteada, sin dejar un segundo grifo amarillo.

Las **opciones de mapa** están en el menú ⋯ (arriba a la derecha): satélite o calles, nombres de calles, grifos y *Atenuar*, que oscurece el mapa para que las piezas resalten.

#### Capas de referencia (KMZ / KML)

*Menú → Capas de referencia (KMZ / KML)…* abre archivos de Google Earth, Google My Maps, CONAF u otros (pre-planes, límites de sectores, perímetros, rutas de evacuación):

- Puntos, líneas y polígonos se dibujan con los colores del archivo; las **imágenes superpuestas** que vienen dentro del KMZ (GroundOverlay) se ponen en su lugar, ya georreferenciadas.
- Al pasar el mouse se ve el nombre, la descripción (solo el texto) y la carpeta. **Clic en un polígono** lo pasa al croquis como **estructura** o **zona especial**.
- Cada capa se puede mostrar u ocultar, ajustar su opacidad, encuadrar (*Ver*) o quitar.
- Se leen en el navegador sin bibliotecas externas (funciona también sin conexión) y quedan **solo en este aparato**, para todos sus incidentes: no se comparten por el lobby ni van en el croquis exportado (pueden ser información sensible). Las imágenes enlazadas a internet no se cargan, solo las que vienen dentro del archivo.

#### Viento

En la esquina inferior derecha del mapa hay una **rosa de los vientos**: la flecha azul muestra **hacia dónde va el viento** (y el humo), y al lado van la velocidad, de dónde viene y las ráfagas. Si hay un edificio de 8 pisos o más, se agrega el viento a la altura del edificio (80, 120 o 180 m), que suele ser bastante más fuerte. Es un pronóstico de modelos para el sector, no una medición en el lugar: entre edificios el viento cambia. Con clic se ve el detalle y se puede **anotar el viento observado** en el lugar, que pasa a mostrarse en vez del pronóstico (queda en la bitácora). Con viento observado, la rosa muestra **dos flechas**: naranja el observado y azul el pronóstico. Se puede ocultar en *Ajustes*. Al pasar el mouse por encima se agranda y muestra el viento en altura y, si se anotó el observado, también el pronóstico; con un clic se abre el detalle completo.

**Pluma de humo:** desde cada foco activo (marcador de fuego no extinguido o área de fuego) se dibuja un cono gris punteado hacia donde sopla el viento. Su largo crece con la velocidad (unos 120 m más 30 m por cada km/h, hasta 900 m) y se ajusta al cambiar el viento o al anotar el observado. Es una **zona sugerida** para pensar en evacuación, ventilación y en dónde no poner el puesto de mando ni la zona de espera; no es un modelo de dispersión. Se apaga en *Opciones de mapa → Humo (viento)*.

### 3.6 Bitácora

La pestaña **Bitácora** (junto a *Carros*, arriba de la columna izquierda) es la línea de tiempo del incidente, con hora real y tiempo desde el inicio (T+). Se llena sola; nadie tiene que escribir más.

| Se anota sola | Ejemplo |
|---|---|
| Despacho y llegada de carros | `Despachados (1ª alarma): B-21, Q-7` · `B-21 llegó a escena` |
| Estado y función de cada carro | `B-21: Trabajando · Ataque` · `Q-7: Retirándose` |
| MAYDAY y víctimas | `MAYDAY · P19` · `MAYDAY resuelto · P19 · duró 12 min` · `2 víctimas rescatadas · P19` |
| Fuego, humo, ventilación, RIT, líneas e instalaciones | `Humo · P20` · `Ventilador inyectando aire · P1` · `Línea de ataque · 52 mm · B-1 · P18` |
| Notas de piso | `Nota: Red seca rota · P12` |

- **Anotar a mano:** una caja de texto y botones rápidos (*Fuego controlado*, *Fuego extinguido*, *PAR realizado*, *Se solicita apoyo*, *Corte de gas/luz*…).
- **Claves radiales del CBS** (ODD 28/2023): el botón *Claves…* agrupa las de trabajo en la emergencia (6-6, 6-7, 6-16, 12-6, 12-7, 7-6, 7-7, 12-13), seguridad (7-3, 7-4, 7-5, 7-8, 7-9 quedan como críticas), apoyos solicitados (1-0 a 1-16) y material solicitado (2-0 a 2-16). Se toca la clave, se escribe el detalle si hace falta en el recuadro de arriba (la vista previa muestra cómo quedará) y se pulsa *Anotar* o Enter (`1-4` + `Enel` → *1-4 · Se solicita empresa: Enel*). También se puede escribir la clave directo: `6-7` o `7-8 sector B`.
- El Puesto de Comando se anota como **7-0** y la Zona de espera como **12-13**; un carro que se retira queda con **(6-9)** y uno en su cuartel con **(6-10)**.
- El despacho pegado con una clave 10 pone su nombre en el título (`10-0-2` → *Estructural edificio (4 o más pisos)*); un **10-0-6** recuerda las zonas ZTP/ZAP de incendio patrimonial.
- **Correcciones:** un cambio dentro del primer minuto corrige la misma línea (por ejemplo, elegir el piso justo después de poner el marcador). Lo que se **deshace** queda **tachado**, no se borra.
- **Filtros:** Todo, Críticos (MAYDAY, víctimas, riesgos), Carros, Notas y ★ Lecciones. Clic en una línea lleva el mapa a ese lugar.
- **Lecciones aprendidas:** la estrella ☆ al pasar sobre una línea la marca como lección, durante el incidente o al revisarlo después. Queda resaltada en ámbar, tiene su propio filtro, va marcada con ★ en el `.txt` y el `.csv`, y el `.txt` agrega al final un resumen *Lecciones aprendidas*. Viaja en el respaldo `.json` y en el escenario.
- **Exportar:** `.txt` para el parte o informe, o planilla `.csv`. La bitácora también va dentro del respaldo `.json`.
- **Recordatorio de PAR** (opcional, en *Ajustes*): cada 10, 15, 20 o 30 min aparece un aviso; *PAR realizado* lo anota y reinicia el plazo.
- **Tiempo con ERA por equipo:** cada equipo que entra lleva su propio tiempo, no el carro: pitones (línea de ataque), RIT, ByR, escalas, evacuación, remoción y especialidades. En el panel del equipo, *🫁 Ingresa con ERA* inicia un contador que se ve sobre el marcador o junto al rótulo del pitón (`🫁 12′30`). A los 13 min suena la **primera alarma (Vibralert)**: se pone ámbar y anota *salir o relevo*; a los 23 min se acaba el aire: se pone rojo, parpadea y anota *sin aire, debe estar fuera* como crítico. Los dos tiempos se cambian en *Ajustes*. *Salió* lo detiene y anota cuánto estuvo dentro; si el equipo es un marcador (ByR, RIT, evacuación, escala, etc.) además **se quita del croquis**. Con *🔄 Relevo* el equipo sigue en el mapa. Una línea de ataque queda tendida: solo termina su tiempo de ERA. Complementa el PAR: el PAR cuenta personas y el ERA cuenta aire. **🔄 Relevo** (junto al contador): entran bomberos de refresco con aire nuevo y el contador parte de cero; la línea o el equipo no cambia en el mapa, y los que salen quedan *descansando* 15 min (no cuentan como libres) y después vuelven solos. Si no hay suficientes libres, el relevo no se puede hacer.

### 3.7 Formularios SCI

La pestaña **SCI** del panel lateral reúne los formularios del **Sistema de Comando de Incidentes**, el estándar internacional de gestión de emergencias. Cada formulario se descarga en **PDF sobre la planilla oficial**, con lo que el croquis ya sabe escrito en azul; lo que la app no sabe queda en blanco para llenarlo a mano. El PDF se arma en el navegador con [pdf-lib](https://pdf-lib.js.org/), sin enviar datos a ningún servidor. Las planillas están en `forms/`.

**SCI-201 · Resumen del incidente** (4 páginas)

| Bloque | Se llena con |
|---|---|
| 1–3. Nombre, fecha y lugar | Título, momento de la descarga, dirección y coordenadas |
| 4. Amenazas | Fuego activo por piso, riesgo de colapso, muro en riesgo, dirección del humo, materiales peligrosos, MAYDAY activo |
| 4. Áreas afectadas | Cada estructura con sus pisos, superficie y pisos con fuego |
| 4. Aislamiento | ZRM, calles cortadas y zonas de colapso |
| 7. Tácticas | Qué hace cada carro y en qué lado, agrupado por función |
| 8–9. PC y área de espera | Dirección donde están los íconos del PC y de la zona de espera (ej: *Matucana 100*), más su detalle |
| 15. Mapa situacional | Vista general de calles a escala territorial, centrada en la estructura, con norte y barra de escala (sin letreros de función ni zona de humo) |
| 16–17. Resumen de acciones | La bitácora en orden (20 por hoja; si hay más, se agregan hojas) |

En blanco: naturaleza del incidente, objetivos, estrategias, rutas, mensaje de seguridad, canales, organigrama (aún no está normado) y nombre y firma del CI. La dirección del PC y de la zona de espera se busca en OpenStreetMap (Nominatim) solo con la ubicación del ícono; sin conexión quedan las coordenadas.

**SCI-207 · Registro de víctimas.** El panel de cada víctima tiene una sección *Registro de la víctima (SCI-207)*: nombre, sexo, edad, clasificación con pastillas de color (rojo, amarillo, verde, negro), lugar de traslado o atendido en el sitio y quién la trasladó. La fecha y hora del traslado se anotan solas al indicar el traslado (con un botón *Ahora* para corregirla). Si un marcador tiene varias víctimas, se elige cuál con los botones 1, 2, 3… El formulario lleva un renglón por víctima con esos datos, la casilla **ACV** marcada si está instalada y una columna extra **Notas** a la derecha (cuántas eran en ese marcador, la nota, el piso, el lado y si fue rescatada); para que quepa, la planilla se imprime al 90 %.

**SCI-211 · Registro y control de recursos.** Un carro por renglón, en el orden en que se despacharon (15 por hoja):

| Columna | Se llena con |
|---|---|
| Nombre del incidente | Título y dirección del incidente |
| Fecha y hora de preparación | El momento de la descarga |
| Lugar de registro | *Puesto de Comando* (editable en la pestaña) |
| 2. Solicitud, fecha y hora | Hora en que el carro se agregó al despacho |
| 3. Clase | Tipo de carro según su sigla: B, BX, RX, M, Q, Z… |
| 5. Arribo, fecha y hora | Hora en que el carro se ubicó en el mapa |
| 6. Institución | *CBS* (editable en la pestaña) |
| 7. Matrícula | Código del carro (B-3, RX-6…) |
| 8. Número de personas | Dotación de inicio del panel del carro |
| 9. Disponible | Carro en escena *Sin función*, con su lado si lo tiene |
| 10. No disponible | *No puede cumplir* o *Retirándose* |
| 11. Asignado a | Sus funciones y su lado (ej: *Ataque · Lado A*) |
| 13. Desmovilizado, fecha y hora | Hora en que el carro pasó a *Retirado* |

Quedan en blanco: quién pidió el recurso (1), el **tipo** (4, aún no normado), quién autorizó la desmovilización (12) y la firma.

**Planillas DPOCI** (Departamento de Planificación de Operaciones contra Incendio del CBS), al final de la pestaña. Se llenan con la misma lógica, en la planilla original apaisada para imprimir a doble cara:

- **Planilla A · Labores por máquina:** un carro por renglón en orden de llegada, con máquina, quién está a cargo, personal (dotación de inicio y final si cambió), si está armado a grifo (*Sí* o *Seco*), función (o su estado si no está trabajando) y ubicación (lado y calle donde está el carro). Más de 26 carros agregan hojas.
- **Planilla B · Trenes de abastecimiento:** cada tren como en la vista de trenes de la app. A la izquierda, en *Máquinas de ataque*, los carros más cerca del fuego con sus pitones y su grifo (ej: *2P/G*; una trifurcación que solo reparte a pitones se suma a su carro); hacia la derecha los que los alimentan, con conexiones, piscinas y diámetros, hasta el PAP y el PAS.
- **Planilla C · Croquis del área de trabajo:** la misma vista de calles centrada en la estructura del SCI-201.
- **Imagen del croquis en las planillas:** se recorta a lo desplegado (estructuras, carros, equipos, líneas y grifos en uso a menos de ~260 m) con la proporción del recuadro de cada planilla, con piezas más chicas, sin rótulos negros y con las pastillas de lados A–D pequeñas, para que se lea bien impreso.

Queda en blanco el nombre y código del oficial de Comandancia que completó el registro. La calle de cada carro se busca en OpenStreetMap (Photon) solo con su ubicación.

### 3.8 Carros iCBS: llamados, 6-0 y GPS

Con un token de la app **Carros iCBS** (de la 14ª Compañía, en [icbs.pipa.one/app](https://icbs.pipa.one/app)) pegado en *Ajustes → Carros iCBS*, Croquis PM lee el estado de los carros desde la Central:

| Qué informa la Central | Qué hace el croquis |
|---|---|
| Llamados activos (clave, dirección, coordenadas, hora de despacho) | Al empezar un *Nuevo incidente* (o en *Menú → Llamados activos*) se elige el llamado: título con la clave, mapa en el lugar, reloj desde la hora de despacho y los carros cargados |
| Carros que se suman al llamado | Aparecen solos en *Por ubicar* |
| 6-0 (a cargo, personas, especialidades) | Llena *A cargo* y *Dotación inicio* del carro (si se editan a mano, ya no se sobrescriben) y lo anota en la bitácora |
| Posición GPS antes del 6-3 | El carro se ve **transparente y con borde punteado** sobre su GPS, con la distancia al incidente |
| 6-3 | Hora de llegada (croquis, bitácora, SCI-211, DPOCI); el carro queda en su última posición GPS y deja de seguirla: se **reubica a mano** como un grifo |
| 6-9 / 6-10 | *Retirándose* / *Retirado* (hora de desmovilización del SCI-211) |

Se consulta cada 10 segundos mientras el croquis está vinculado a un llamado. En el lobby solo consulta el host; los demás reciben los cambios por el lobby. El token queda solo en ese aparato.

**Dónde funciona:** en la **versión de Windows** (el programa hace la consulta). En la página web funcionará cuando el servidor de Carros iCBS permita conexiones desde ella (CORS); hasta entonces la app lo avisa.

### 3.9 Compartir y respaldar

| Función | Qué hace |
|---|---|
| **Imagen** | Croquis en alta resolución (doble de la pantalla) con encabezado del incidente, hora y resumen; se copia para pegar o se descarga en `.jpg` |
| **Copia de terreno** | QR con una copia editable para el celular. Los datos viajan dentro del QR, en la parte `#` del enlace, que el navegador no envía a ningún servidor. La copia nunca modifica el croquis principal |
| **Cambios** | Al volver de terreno, lista lo modificado y muestra con líneas punteadas las posiciones originales |
| **Enlace para seguir editando** | Link con el escenario completo (carros, formas, instalaciones, pisos, bitácora y vista del mapa) para enviarlo a otra persona, que lo abre en su navegador y sigue editándolo. No es edición simultánea: para devolver cambios se envía un enlace nuevo. Si quien lo abre ya tiene un croquis, se le pregunta antes de reemplazarlo. Los datos van dentro del enlace, en la parte `#`, y no se guardan en ningún servidor |
| **Pasar al computador (QR)** / **Recibir desde un teléfono** | Para cuando el primero en llegar arma el croquis en el teléfono o tablet y luego llega el puesto de mando: el teléfono muestra el escenario completo en una secuencia de QR que se repite, y el computador del puesto de mando la lee con su cámara web. Pasa todo, incluida la hora de inicio, así el tiempo del fuego sigue corriendo igual. No usa internet ni servidores; si el computador ya tenía un croquis, pregunta antes de reemplazarlo. *Pasar al computador* solo aparece en pantallas angostas (teléfono) y *Recibir desde un teléfono* solo en pantallas anchas (computador) |
| **Exportar croquis (.json)** | Respaldo completo del incidente |
| **Modo sol** (`S`) | Alto contraste para uso al exterior: piezas más grandes, líneas más gruesas y mapa con más contraste |

En celulares y tablets verticales, la lista de carros se abre como panel deslizable y las herramientas quedan en una barra inferior. Junto a *Compartir* aparece un **candado deslizable** que bloquea la pantalla: mientras está cerrado no se puede mover, tocar ni hacer zoom sobre el croquis (sirve para llevar el teléfono en la mano o el bolsillo sin pasar a llevar nada); los cambios que lleguen de otros siguen viéndose. Se abre deslizándolo de nuevo. En el computador no aparece.

---


### 3.10 Lobby en vivo

Varios aparatos pueden trabajar **sobre el mismo croquis en vivo**: el computador del puesto de mando crea el lobby (píldora gris **Práctica** de la barra superior → *Crear lobby*) y los demás se unen con el link o el QR desde su celular o computador. Todo viaja cifrado de extremo a extremo; el servidor de mensajes (EMQX público) no puede leer el croquis ni guarda nada.

| Qué trae | Detalle |
|---|---|
| Estado en la barra | Píldora *Práctica* (gris), *En vivo* (verde), *Reconectando* (naranjo) o *Sin señal del host* (rojo) |
| Aparato del host | Cualquiera con navegador. Mientras es host, la app pide que la pantalla no se apague; en tablet o celular avisa una vez que no se bloquee la pantalla ni se cambie de app (si la página queda en segundo plano, los demás ven *Sin señal del host*). |
| Niveles (sistema de honor) | Cada uno declara el suyo al entrar: **1 · Voluntario** (solo el mapa territorial), **2 · Capitán u oficial a cargo** (mapa territorial y estructural, bitácora y chat), **3 · Puesto de mando** (todo). Quien crea el lobby es nivel 3 y el host no aplica cambios de los niveles 1 y 2 |
| Chat | Con el nombre y cargo con que cada uno entró; 📍 marca un punto tocando el mapa y *→ Bitácora* copia el mensaje a la bitácora |
| Rastro de 30 s | Lo que mueve o borra otra persona deja su lugar anterior transparente con línea punteada, para devolverlo a mano si no tiene sentido |
| Bitácora con autor | Cada entrada registra quién hizo el cambio |

Detalle técnico en **[LOBBY.md](LOBBY.md)**. Las novedades se prueban primero en la [versión de pruebas](https://lechugaluminio.github.io/Simulador-PM-Lobby/).

## Pendiente para el servidor propio (Azure)

Funciones que necesitan un servidor propio y quedan anotadas para esa etapa:

- **Planos compartidos en el lobby:** subir la imagen al servidor y repartir solo el enlace, para que todos vean el mismo plano.
- **Planos DXF/DWG** (vectoriales, con capas por piso).
- **Imágenes en el chat del lobby.**
- **Relé de iCBS desde el servidor:** consulta continua de llamados, 6-0 y GPS, repartida a todo el lobby sin CORS.
- **iCBS en el servidor:** llegadas, dotación y contabilidad de personal tomadas del sistema, no tipeadas en el PM.
- **Biblioteca de escenarios compartida:** los escenarios de capacitación guardados en el servidor, para que cualquier instructor los cargue sin pasar archivos.
- **Memoria por dirección:** al abrir un incidente en una dirección ya atendida, mostrar incidentes previos, planos, accesos y grifos que fallaron.
- **Pre-planes de edificios críticos:** planos, accesos, red seca/húmeda y contactos cargados de antemano (información sensible, solo en el servidor institucional).
- **Grifos con fallas:** mapa acumulado de grifos marcados sin agua, con reporte para Aguas Andinas.
- **Tablero de Comandancia:** vista con todos los incidentes activos de la ciudad.
- **Fotos y videos georreferenciados** en el chat y la bitácora.
- **Mapa de calor y tiempos por sector:** sensible si se usa para evaluar compañías; definir antes quién lo ve.
- **Matrices de agua oficiales:** el plano de matrices de Aguas Andinas guardado solo en el servidor institucional (requiere acuerdo con la empresa). La app pide únicamente las matrices cerca del incidente abierto (por ejemplo 500 m alrededor), solo para usuarios con cuenta institucional, y las guarda solo en la memoria de la pestaña: no quedan en el navegador ni en los croquis exportados. El servidor anota quién pidió qué zona y cuándo. Reemplazan a las matrices dibujadas a mano en esa zona.

## 4. Créditos y autoría

| Elemento | Autor | Licencia / nota |
|---|---|---|
| Concepto, convenciones de la pizarra y decisiones de diseño | [Lechugaluminio](https://github.com/Lechugaluminio) | Proyecto propio, basado en su práctica en el puesto de mando |
| Código de la aplicación | [Lechugaluminio](https://github.com/Lechugaluminio) con asistencia de [Claude](https://anthropic.com) (Anthropic) | HTML, CSS y JavaScript en un solo archivo |
| Motor de mapa | [MapLibre GL JS](https://maplibre.org/) 4.7.1 | Licencia BSD-3-Clause |
| Códigos QR | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4, Kazuhiko Arase | Licencia MIT |
| Imagen satelital, mapa de calles y nombres | © Esri y sus proveedores | Servicios de teselas de ArcGIS Online, con atribución en el mapa |
| Búsqueda de direcciones y cruces, mapa sin conexión | © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (Nominatim, Overpass) | Datos ODbL |
| Grifos | Aguas Andinas · [Ubicación de grifos](https://www.aguasandinas.cl/web/aguasandinas/ubicacion-de-grifos) | Mapa público de la empresa |
| Viento | [Open-Meteo](https://open-meteo.com/) | Datos CC BY 4.0, API gratuita para uso no comercial |
| PDF de los formularios | [pdf-lib](https://pdf-lib.js.org/) 1.17.1 | Licencia MIT |
| Planillas de formularios | SCI-201, SCI-207 y SCI-211 del Sistema de Comando de Incidentes; planillas A, B y C del DPOCI (CBS) | Se rellenan sin modificar su diseño (el SCI-207 se imprime al 90 % para agregar la columna *Notas*) |
| Dirección del PC, zona de espera y carros en los formularios | © colaboradores de OpenStreetMap ([Nominatim](https://nominatim.org/), [Photon](https://photon.komoot.io/)) | Búsqueda inversa con la sola ubicación del ícono |
| Íconos y símbolos (piezas, llama, PC, E, ACV, PAP, PAS, RIT, MAYDAY) | Dibujados con código (SVG y canvas) | Símbolos según el estándar SCI |

---

## 5. Reflexión

Este proyecto busca mejorar la visión de la escena desde el puesto de mando, la claridad de la información y su transmisión mediante funciones cooperativas.

No pretende ser un sistema panóptico. Se limita a las funciones que hoy se llevan a mano en la pizarra y las traslada al soporte digital, integrando la información de mapas y grifos.

Al ser de código abierto y funcionar en el navegador, busca evitar barreras de entrada y ser lo más accesible posible.

---

## 6. Ejecutar

### Usar la aplicación

- **En línea:** https://lechugaluminio.github.io/Simulador-PM/ (Chrome o Edge, en el computador del PM).
- **Pantalla grande:** pantalla completa.
- Se usa con **mouse**; el teclado es opcional.

### Atajos de teclado

| Tecla | Acción |
|---|---|
| `Tab` | Cambiar entre vista Territorio y Estructura |
| `V` | Mover / seleccionar |
| `E` `F` `R` `C` | Estructura / Área fuego / ZRM / Colapso |
| `U` `M` `W` | Humo / Muro con riesgo / Ventilación |
| `X` | Víctima |
| `B` `Q` | Línea de abastecimiento / Calle cortada |
| `L` `K` | Línea de ataque / Trazo |
| `1` `2` `5`…`0` | Foco, PC, MAYDAY, RIT, Zona de espera, ACV, PAP, PAS |
| `T` | Texto |
| `,` `.` | Girar 15° el carro seleccionado |
| `A` | Orientar con el lado A abajo |
| `N` | Norte arriba |
| `Z` | Encuadrar todo |
| `S` | Modo sol |
| `J` | Trenes de abastecimiento |
| `Enter` / `Backspace` | Terminar el dibujo / quitar el último punto |
| `Supr` | Borrar lo seleccionado |
| `Ctrl+Z` | Deshacer |
| `Esc` | Cancelar la herramienta |
| `H` o `?` | Ayuda |

### Estructura del repositorio

```
index.html   ← la aplicación completa (lo que publica GitHub Pages)
lobby.js     ← lobby en vivo (conexión, chat y niveles); LOBBY.md lo explica
local/       ← versión sin conexión para Windows (servidor local, mapa y buscador)
forms/       ← planillas de los formularios SCI (201, 207, 211) y del DPOCI
escenarios/  ← plantillas para jugar en solitario
docs/        ← capturas y video de este README
.nojekyll    ← GitHub Pages sirve los archivos tal cual
```

**GitHub Pages:** *Settings → Pages → Deploy from a branch*, rama `main`, carpeta `/ (root)`.

---

### Versión sin conexión (Windows)

Para el computador del puesto de mando o del K-3: **Menú ⚙ → Ajustes → Descargar versión sin conexión (Windows)…** o directamente [CroquisPM-Windows.zip](https://github.com/Lechugaluminio/Simulador-PM/releases/download/sin-conexion/CroquisPM-Windows.zip).

| Qué guarda en el computador | Detalle |
|---|---|
| La app y sus librerías | Abre sin internet, en su propia ventana (`CroquisPM.exe`) |
| Grifos | Copia del mapa público de Aguas Andinas |
| Mapa local | Calles, nombres, numeración y edificios de OpenStreetMap de Santiago, Estación Central, Independencia, Recoleta, Renca, Providencia, Las Condes, Vitacura y Lo Barnechea, con ~1 km extra para despachos limítrofes |
| Buscador sin conexión | Direcciones (`Calle 1234`), cruces (`Calle A & Calle B`) y nombres de calles |

- Con internet usa el satélite como siempre; **sin internet cambia solo al mapa local** (botón *Sin conexión*).
- Mapa y grifos se **actualizan solos cada 7 días** con conexión, o desde *Menú → Actualizar mapa y grifos sin conexión*. GitHub rehace el mapa cada lunes (`.github/workflows/sin-conexion.yml`).
- Todo queda en la carpeta `datos/` junto al programa: para pasarlo a otro computador se copia la carpeta completa.
- La imagen satelital **no** se guarda: los términos de Esri no permiten descargarla para uso sin conexión.
- Código: `local/croquis_pm.py` (solo librería estándar de Python; también se puede abrir con *Iniciar con Python.bat*).

## Datos y privacidad

- Todo se guarda **solo en el navegador del equipo** (localStorage). Nada del incidente se sube a GitHub ni a otro servidor propio.
- El **enlace para seguir editando** y la **copia de terreno** llevan el escenario dentro del propio enlace (después del `#`, parte que el navegador no envía al servidor). Quien tenga el enlace puede ver el escenario, así que conviene enviarlo solo a quien corresponde. Desde la versión sin conexión, estos enlaces apuntan a la versión publicada, porque `127.0.0.1` no se puede abrir desde otro equipo.
- Para respaldar: *Menú → Exportar croquis (.json)*.
- La aplicación sí consulta servicios públicos para el mapa, la búsqueda, los grifos y el viento (sección 3.5). Esas consultas llevan la zona del mapa o el texto buscado, no el croquis.
